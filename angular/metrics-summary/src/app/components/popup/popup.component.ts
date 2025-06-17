import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';

@Component({
  selector: 'app-popup',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './popup.component.html',
  styleUrl: './popup.component.css'
})
export class PopupComponent implements OnInit {
  httpClient = inject(HttpClient);
  mostPopularLog: any[] = [];
  fetchNumber: string = '5';

  ngOnInit(): void {
    this.applyFilter();
  }

  applyFilter() {
    const term = parseInt(this.fetchNumber, 10);
    if (isNaN(term) || term <= 0) {
      alert('Please enter a positive number for the filter');
      this.mostPopularLog = [];
      return;
    }
    this.fetchMostPopular(term);
  }

  resetFilter() {
    this.fetchNumber = '5';
    this.applyFilter();
  }

  fetchMostPopular(amount: number): void {
    this.mostPopularLog = []; // Clear previous results before fetching new ones

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records')
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extract data
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged)
              .sort((a: any, b: any) => b.success_get - a.success_get)
        ),
        // Use mergeMap to flatten the inner observables for fetching titles
        mergeMap((sortedLogs: any[]) => {
          // Take only the top 'amount' logs for which we need titles
          const logsToFetchTitlesFor = sortedLogs.slice(0, amount);

          if (logsToFetchTitlesFor.length === 0) {
            return of([]); // If no logs, return an empty array observable
          }

          const titleRequests = logsToFetchTitlesFor.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .pipe(
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                catchError(() => of({ ...log, title: 'Error Fetching Title' })) // Handle individual title fetch errors
              )
          );
          // Use forkJoin to wait for all title requests to complete
          return forkJoin(titleRequests);
        }),
        catchError((error) => {
          console.error('Error fetching most popular logs:', error);
          this.mostPopularLog = []; // Clear on error
          // Potentially show a user-friendly error message
          return of([]); // Return an empty observable to complete the stream
        })
      )
      .subscribe((resultsWithTitles: any[]) => {
        // Filter out any results that ended up without a valid title if desired,
        // or just display them with "No Title Found"
        this.mostPopularLog = resultsWithTitles.filter(log => log.title && log.title !== 'No Title Found');
      });
  }

}
