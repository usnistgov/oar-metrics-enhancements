import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';

@Component({
  selector: 'app-popup',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule], // Imports necessary Angular modules.
  templateUrl: './popup.component.html',
  styleUrl: './popup.component.css'
})
export class PopupComponent implements OnInit {
  httpClient = inject(HttpClient);
  mostPopularLog: any[] = []; // Stores the fetched and processed list of popular downloads.
  fetchNumber: string = '5'; // Binds to the input field, determining how many popular logs to display.

  ngOnInit(): void {
    this.applyFilter(); // Initializes the display by applying the default filter on component load.
  }

  // Validates user input for the number of records and triggers data fetching.
  applyFilter() {
    const term = parseInt(this.fetchNumber, 10);
    if (isNaN(term) || term <= 0) {
      alert('Please enter a positive number for the filter'); // Alerts if input is invalid.
      this.mostPopularLog = []; // Clears the display if input is invalid.
      return;
    }
    this.fetchMostPopular(term); // Calls the data fetching method with the validated number.
  }

  // Resets the filter input to default (5) and re-applies it.
  resetFilter() {
    this.fetchNumber = '5';
    this.applyFilter();
  }

  // Fetches usage metrics, identifies top downloads, and then retrieves their titles.
  fetchMostPopular(amount: number): void {
    this.mostPopularLog = []; // Clears existing data before starting a new fetch.

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records') // First API call: fetches all usage metrics.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the relevant data array, defaulting to empty if not found.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged) // Filters out logs missing a timestamp.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts by 'record_download' in descending order.
        ),
        // Uses mergeMap to flatten the stream; for each sorted log, it makes another API call to get the title.
        mergeMap((sortedLogs: any[]) => {
          // Takes only the 'amount' (e.g., 5, 10) logs from the sorted list to fetch titles for.
          const logsToFetchTitlesFor = sortedLogs.slice(0, amount);

          if (logsToFetchTitlesFor.length === 0) {
            return of([]); // If no logs exist after initial filtering, return an empty observable.
          }

          // Creates an array of observables, each fetching a title for a specific EDIID.
          const titleRequests = logsToFetchTitlesFor.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .pipe(
                // Transforms the title response to merge it back with the original log data.
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                // Catches errors for individual title fetches, assigning a placeholder title.
                catchError(() => of({ ...log, title: 'Error Fetching Title' }))
              )
          );
          // Uses forkJoin to wait for all title requests to complete in parallel, ensuring order is maintained.
          return forkJoin(titleRequests);
        }),
        // Catches errors that might occur at any stage of the Observable pipeline.
        catchError((error) => {
          console.error('Error fetching most popular logs:', error);
          this.mostPopularLog = []; // Clears the displayed list if a major error occurs.
          return of([]); // Returns an empty observable to gracefully complete the stream.
        })
      )
      .subscribe((resultsWithTitles: any[]) => {
        // Filters out logs that ended up with 'No Title Found' or 'Error Fetching Title'
        // and assigns the final, clean list to `mostPopularLog`.
        this.mostPopularLog = resultsWithTitles.filter(log => log.title && log.title !== 'No Title Found');
      });
  }
}

