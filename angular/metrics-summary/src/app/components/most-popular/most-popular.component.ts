import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { PopupComponent } from '../popular-popup/popup.component';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';

@Component({
  selector: 'app-most-popular',
  imports: [CommonModule, HttpClientModule, PopupComponent],
  templateUrl: './most-popular.component.html',
  styleUrl: './most-popular.component.css'
})
export class MostPopularComponent implements OnInit{
  httpClient = inject(HttpClient);
  mostPopularLog: any[] = []; // Stores the list of most popular downloads with their titles.

  ngOnInit(): void {
    this.fetchMostPopular(); // Initiates fetching of most popular data on component initialization.
  }

  // Fetches usage metrics, identifies top downloads, and retrieves their titles.
  fetchMostPopular(): void {
    this.mostPopularLog = []; // Clears previous results before a new fetch operation.

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records') // First API call: fetches usage metrics.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the DataSetMetrics array.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged) // Filters out entries without a valid timestamp.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts by 'record_download' in descending order.
              .slice(0, 5) // Takes only the top 5 most downloaded records.
        ),
        // fetch titles
        mergeMap((top5SortedLogs: any[]) => {
          if (top5SortedLogs.length === 0) {
            return of([]); // If no top logs are found, return an empty observable to complete the stream.
          }

          // Maps each top log to an HTTP request to fetch its detailed record (specifically the title).
          const titleRequests = top5SortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .pipe(
                // Transforms the title response to include the original log data and the fetched title.
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                // Catches errors for individual title fetches, assigning a placeholder title.
                catchError(() => of({ ...log, title: 'Error Fetching Title' }))
              )
          );

          // Uses forkJoin to wait for all title requests to complete in parallel, preserving order.
          return forkJoin(titleRequests);
        }),
        // Catches any errors that occur during the initial data fetch or subsequent processing.
        catchError((error) => {
          console.error('Error fetching most popular logs:', error);
          this.mostPopularLog = []; // Clears the list on error.
          return of([]); // Returns an empty observable to gracefully complete the observable stream.
        })
      )
      .subscribe((resultsWithTitles: any[]) => {
        // Filters out logs that ended up with error/missing titles and assigns the final list.
        this.mostPopularLog = resultsWithTitles.filter(log =>
          log.title && log.title !== 'No Title Found' && log.title !== 'Error Fetching Title'
        );
      });
  }
}
