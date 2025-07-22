import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { PopupComponent } from '../popular-popup/popup.component';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-most-popular',
  imports: [CommonModule, HttpClientModule, PopupComponent],
  templateUrl: './most-popular.component.html',
  styleUrl: './most-popular.component.css'
})
export class MostPopularComponent implements OnInit{
  httpClient = inject(HttpClient); // Injects HttpClient for making API calls.
  mostPopularLog: any[] = []; // Stores the list of most popular downloads with their titles.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for fetching dataset usage metrics.
  apiURL = environment.apiURLRecords; // API endpoint for fetching detailed record data (e.g., titles).

  ngOnInit(): void {
    this.fetchMostPopular(); // Initiates fetching of most popular data when the component initializes.
  }

  // Fetches usage metrics, identifies top downloads, and retrieves their titles.
  fetchMostPopular(): void {
    this.mostPopularLog = []; // Clears previous results before starting a new fetch operation.

    this.httpClient
      .get<any>(this.apiUsageURL) // First API call: fetches usage metrics data.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the 'DataSetMetrics' array from the API response.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged) // Filters out logs that do not have a valid 'last_time_logged' timestamp.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts the filtered logs by 'record_download' in descending order (most downloaded first).
              .slice(0, 5) // Takes only the top 5 most downloaded records to process further.
        ),
        // Use mergeMap to make a subsequent API call for each of the top 5 logs to fetch their titles.
        mergeMap((top5SortedLogs: any[]) => {
          if (top5SortedLogs.length === 0) {
            return of([]); // If no top logs are found, return an empty observable to complete the stream gracefully.
          }

          // Maps each top log to an HTTP request to fetch its detailed record (specifically the title).
          const titleRequests = top5SortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`${this.apiURL}?ediid=${log.ediid}&include=title&exclude=_id`) // Fetch title for the specific EDIID.
              .pipe(
                // Transforms the title response to include the original log data and the fetched title.
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                // Catches errors for individual title fetches, assigning a placeholder title.
                // This prevents a single failed title fetch from breaking the entire forkJoin.
                catchError(() => of({ ...log, title: 'Error Fetching Title' }))
              )
          );

          // Uses forkJoin to wait for all title requests to complete in parallel, preserving their original order.
          return forkJoin(titleRequests);
        }),
        // Catches any errors that occur during the initial data fetch or any subsequent processing within the pipe.
        catchError((error) => {
          console.error('Error fetching most popular logs:', error); // Log the error for debugging.
          this.mostPopularLog = []; // Clears the list on error to indicate no data is available.
          return of([]); // Returns an empty observable to gracefully complete the observable stream.
        })
      )
      .subscribe((resultsWithTitles: any[]) => {
        // Filters out logs that ended up with error/missing titles and assigns the final valid list to 'mostPopularLog'.
        this.mostPopularLog = resultsWithTitles.filter(log =>
          log.title && log.title !== 'No Title Found' && log.title !== 'Error Fetching Title'
        );
      });
  }
}