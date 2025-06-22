import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-latest-downloads',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './latest-downloads.component.html',
  styleUrl: './latest-downloads.component.css'
})
export class LatestDownloadsComponent implements OnInit {
  httpClient = inject(HttpClient)
  currentDate: Date = new Date();
  recentLogs: any[] = []; // Stores the final list of recent downloads with titles.

  ngOnInit(): void {
    this.fetchLatestDownloads(); // Initiates data fetching when the component starts.
  }

  fetchLatestDownloads(): void {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records') // Fetches usage metrics data.
      .subscribe((data) => {
        const logs = data?.DataSetMetrics || [];

        // Filters out logs without a 'last_time_logged' and sorts them by most recent,
        // then takes the top 50 to reduce subsequent API calls.
        const validLogs = logs
          .filter((item: any) => item.last_time_logged)
          .sort((a: any, b: any) => new Date(b.last_time_logged).getTime() - new Date(a.last_time_logged).getTime())
          .slice(0, 50)

        let completedFetches = 0; // Counter to track completion of individual title fetches.

        // Iterates through each log to fetch its corresponding title based on ediid.
        validLogs.forEach((log: any) => {
          if (log.ediid) {
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .subscribe({
                next: (titleData) => {
                  log.title = titleData?.ResultData?.[0]?.title || "Title Not Found" // Assigns fetched title or a default.
                  completedFetches++;
                  // Once all titles are fetched, process and assign the recent logs.
                  if (completedFetches === validLogs.length) {
                    this.filterAndAssignRecentLogs(validLogs);
                  }
                },
                error: (error) => {
                  console.error(`Error fetching title for ediid ${log.ediid}:`, error)
                  log.title = 'Error Fetching Title' // Assigns an error message if title fetch fails.
                  completedFetches++;
                  if (completedFetches === validLogs.length) {
                    this.filterAndAssignRecentLogs(validLogs);
                  }
                }
              });
          } else {
            log.title = 'EDIID Missing' // Handles cases where ediid is missing.
            completedFetches++;
            if (completedFetches === validLogs.length) {
              this.filterAndAssignRecentLogs(validLogs);
            }
          }
        });
      });
  }

  // Filters out logs with placeholder titles (not found/error) and assigns the top 5 to 'recentLogs'.
  filterAndAssignRecentLogs(logs: any[]): void {
    this.recentLogs = logs.filter(log =>
      log.title !== "Title Not Found" &&
      log.title !== "Error Fetching Title" &&
      log.title !== "EDIID Missing"
    )
    .slice(0, 5); // Takes only the first 5 valid logs.
  }
}
