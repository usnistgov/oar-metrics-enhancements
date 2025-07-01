import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-popup',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule], // Imports necessary Angular modules for common directives, HTTP, and form handling.
  templateUrl: './popup.component.html',
  styleUrl: './popup.component.css'
})
export class PopupComponent implements OnInit {
  httpClient = inject(HttpClient); // Injects HttpClient for making API requests.
  mostPopularLog: any[] = []; // Stores the fetched and processed list of popular downloads, including titles.
  fetchNumber: string = '5'; // Binds to the number input field in the template; determines how many popular logs to display.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for fetching dataset usage metrics.
  apiURL = environment.apiURLRecords; // API endpoint for fetching detailed dataset records (e.g., titles).

  ngOnInit(): void {
    this.applyFilter(); // Initializes the display by applying the default filter value on component load.
  }

  // Validates user input for the number of records to fetch and triggers data fetching.
  applyFilter() {
    const term = parseInt(this.fetchNumber, 10); // Parse the input string to an integer.
    // Check if the parsed number is invalid (NaN) or not positive.
    if (isNaN(term) || term <= 0) {
      alert('Please enter a positive number for the filter'); // Alert the user about invalid input.
      this.mostPopularLog = []; // Clear current results if input is invalid.
      return; // Stop execution.
    }
    this.fetchMostPopular(term); // Call the data fetching method with the validated number.
  }

  // Resets the filter input to its default value (5) and re-applies the filter.
  resetFilter() {
    this.fetchNumber = '5'; // Set the input model back to its default string value.
    this.applyFilter(); // Trigger the data fetch with the default number.
  }

  // Fetches usage metrics, identifies top downloads based on 'amount', and then retrieves their titles.
  fetchMostPopular(amount: number): void {
    this.mostPopularLog = []; // Clears any existing data before starting a new fetch operation.

    this.httpClient
      .get<any>(this.apiUsageURL) // First API call: fetches all usage metrics.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the 'DataSetMetrics' array from the response, defaulting to empty.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged) // Filters out logs that do not have a valid 'last_time_logged' timestamp.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts the filtered logs by 'record_download' in descending order (most downloaded first).
        ),
        // Uses mergeMap to flatten the stream: for each sorted log, it makes another API call to get its title.
        mergeMap((sortedLogs: any[]) => {
          // Takes only the specified 'amount' (e.g., 5, 10) logs from the sorted list to fetch titles for.
          const logsToFetchTitlesFor = sortedLogs.slice(0, amount);

          if (logsToFetchTitlesFor.length === 0) {
            return of([]); // If no logs exist after initial filtering (or amount is 0), return an empty observable.
          }

          // Creates an array of observables, each representing an HTTP request to fetch a title for a specific EDIID.
          const titleRequests = logsToFetchTitlesFor.map((log: any) =>
            this.httpClient
              .get<any>(`${this.apiURL}?ediid=${log.ediid}&include=title&exclude=_id`) // Fetch title for the given EDIID.
              .pipe(
                // Transforms the title API response to merge the fetched title back with the original log data.
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                // Catches errors for individual title fetches, assigning a placeholder title.
                // This prevents a single failed title request from causing the entire forkJoin to fail.
                catchError(() => of({ ...log, title: 'Error Fetching Title' }))
              )
          );
          // Uses forkJoin to wait for all individual title requests to complete in parallel, ensuring the order is maintained.
          return forkJoin(titleRequests);
        }),
        // Catches errors that might occur at any stage of the Observable pipeline (e.g., initial API call fails).
        catchError((error) => {
          console.error('Error fetching most popular logs:', error); // Log the error for debugging purposes.
          this.mostPopularLog = []; // Clears the displayed list if a major error occurs.
          return of([]); // Returns an empty observable to gracefully complete the stream, preventing app crashes.
        })
      )
      .subscribe((resultsWithTitles: any[]) => {
        // Filters out logs that ended up with 'No Title Found' or 'Error Fetching Title' as placeholders.
        // Assigns the final, clean list of popular logs with valid titles to `mostPopularLog`.
        this.mostPopularLog = resultsWithTitles.filter(log => log.title && log.title !== 'No Title Found' && log.title !== 'Error Fetching Title');
      });
  }
}