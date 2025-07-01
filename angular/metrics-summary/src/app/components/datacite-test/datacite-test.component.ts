import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-datacite-test',
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './datacite-test.component.html',
  styleUrl: './datacite-test.component.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // Required to use custom elements (like web components for the badge)
})
export class DataciteTestComponent implements OnInit {
  httpClient = inject(HttpClient);
  DOILogs: any[] = []; // Stores the list of DOIs and their corresponding titles.
  selectedDOI: string = ''; // Holds the DOI currently selected in the dropdown.
  badgeReady: boolean = false; // Controls when the DataCite badge component is rendered.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for usage metrics.
  apiURL = environment.apiURLRecords; // API endpoint for detailed record data (DOI, title).

  ngOnInit(): void {
    this.fetchData(); // Load data on component initialization.
  }

  fetchData() {
    this.DOILogs = []; // Clear previous data.
    this.badgeReady = false; // Hide badge during data fetch to prevent stale display.

    this.httpClient
      .get<any>(this.apiUsageURL) // Fetch dataset usage metrics.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extract relevant metrics array.

        // For each usage log, fetch its detailed record (DOI and title).
        mergeMap((sortedLogs: any[]) => {
          if (sortedLogs.length === 0) {
            return of([]); // If no logs, return empty.
          }

          // Create an observable for each detailed record request.
          const doiRequests = sortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`${this.apiURL}?ediid=${log.ediid}&include=doi,title&exclude=_id`)
              .pipe(
                // Map API response to extract DOI and title.
                map((doiData) => {
                  let doi = doiData?.ResultData?.[1]?.doi || 'No DOI Found';
                  const title = doiData?.ResultData?.[0]?.title || 'No Title Found';

                  // Remove "doi:" prefix if present.
                  if (doi.startsWith('doi:')) {
                    doi = doi.substring('doi:'.length);
                  }
                  return { ...log, doi, title }; // Combine original log with fetched details.
                }),
                // Handle individual DOI/title fetch errors, assign placeholders.
                catchError(() => of({ ...log, doi: 'Error Fetching DOI', title: 'Error Fetching Title' }))
              )
          );
          // Wait for all individual DOI/title requests to complete.
          return forkJoin(doiRequests);
        }),
        // Catch any errors from the main data fetching pipeline.
        catchError((error) => {
          console.error('Error fetching DOI logs:', error);
          this.DOILogs = []; // Clear data on error.
          return of([]); // Complete gracefully.
        })
      )
      .subscribe((resultsWithDetails: any[]) => {
        // Filter out any entries that failed to fetch or had missing data.
        this.DOILogs = resultsWithDetails.filter(log =>
          log.title && log.title !== 'No Title Found' && log.title !== 'Error Fetching Title' &&
          log.doi && log.doi !== 'No DOI Found' && log.doi !== 'Error Fetching DOI'
        );

        // Sort the list alphabetically by title.
        this.DOILogs.sort((a: any, b: any) => {
          const titleA = a.title.toLowerCase();
          const titleB = b.title.toLowerCase();

          if (titleA < titleB) {
            return -1;
          } else if (titleA > titleB) {
            return 1;
          }
          return 0;
        });

        // Select the first DOI in the list by default, if available.
        if (this.DOILogs.length > 0) {
          this.selectedDOI = this.DOILogs[0].doi;
        }
        // Once data is loaded and a DOI is selected, enable badge rendering.
        this.badgeReady = true;
      });
  }

  /**
   * Called when a new DOI is selected from the dropdown.
   * Forces the DataCite metrics badge to re-render with the new DOI.
   * This is a common pattern for web components that don't react dynamically to property changes.
   */
  onDoiSelected(): void {
    this.badgeReady = false; // Hide the badge.
    // Use a small delay to ensure Angular completes the removal of the old badge
    // before re-adding it to the DOM with the new DOI.
    setTimeout(() => {
      this.badgeReady = true; // Show the badge, triggering its re-creation.
    }, 50);
  }
}