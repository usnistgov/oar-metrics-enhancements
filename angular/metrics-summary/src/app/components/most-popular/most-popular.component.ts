import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { PopupComponent } from '../popup/popup.component';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';

@Component({
  selector: 'app-most-popular',
  imports: [CommonModule, HttpClientModule, PopupComponent],
  templateUrl: './most-popular.component.html',
  styleUrl: './most-popular.component.css'
})
export class MostPopularComponent implements OnInit{
  httpClient = inject(HttpClient);
  mostPopularLog: any[] = [];

  ngOnInit(): void {
      this.fetchMostPopular();
  }

  fetchMostPopular(): void {
    this.mostPopularLog = []; // Clear previous results before fetching new ones

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records')
      .pipe(
        // Step 1: Extract data, filter out null dates, and sort by success_get
        map((data) => data?.DataSetMetrics || []),
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged)
              .sort((a: any, b: any) => b.success_get - a.success_get)
              .slice(0, 5) // Take only the top 5 *after* sorting
        ),
        // Step 2: For these top 5 logs, fetch their titles
        mergeMap((top5SortedLogs: any[]) => {
          if (top5SortedLogs.length === 0) {
            return of([]); // If no logs, return an empty array observable
          }


          // Create an array of Observables, each fetching a title for one of the top 5 logs
          const titleRequests = top5SortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .pipe(
                // Map the title response back into the original log object
                map((titleData) => ({ ...log, title: titleData?.ResultData?.[0]?.title || 'No Title Found' })),
                // Handle individual title fetch errors gracefully
                catchError(() => of({ ...log, title: 'Error Fetching Title' }))
              )
          );


          // Step 3: Use forkJoin to wait for ALL title requests to complete.
          // The results from forkJoin will be in the order the requests were *provided* to it,
          // which is the order of top5SortedLogs, so the order is maintained.
          return forkJoin(titleRequests);
        }),
        // Step 4: Handle any errors from the initial API call or subsequent stages
        catchError((error) => {
          console.error('Error fetching most popular logs:', error);
          this.mostPopularLog = []; // Clear on error
          return of([]); // Return an empty observable to complete the stream
        })
      )
      .subscribe((resultsInOrder: any[]) => {
        // Step 5: Update mostPopularLog with the correctly ordered and titled results
        // Filter out any entries that might still have error/no title messages if desired
        this.mostPopularLog = resultsInOrder.filter(log => log.title && log.title !== 'No Title Found' && log.title !== 'Error Fetching Title');
      });
  }

}
