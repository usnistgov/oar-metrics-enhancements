import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-latest-downloads',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './latest-downloads.component.html',
  styleUrl: './latest-downloads.component.css'
})
export class LatestDownloadsComponent implements OnInit {
  httpClient = inject(HttpClient)
  currentDate: Date = new Date(); // Stores the current date, though not directly used in the current logic.
  recentLogs: any[] = []; // Stores the final list of the 5 most recent valid downloads with their titles.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for fetching dataset usage metrics.
  apiURL = environment.apiURLRecords; // API endpoint for fetching detailed dataset records (e.g., titles).

  ngOnInit(): void {
    this.fetchLatestDownloads(); // Initiates data fetching when the component initializes.
  }

  fetchLatestDownloads(): void {
    this.httpClient
      .get<any>(this.apiUsageURL) // Fetch initial usage metrics data.
      .subscribe((data) => {
        const logs = data?.DataSetMetrics || []; // Extract 'DataSetMetrics' array, default to empty if not found.

        // Filters out logs without a 'last_time_logged' timestamp.
        // Sorts logs by 'last_time_logged' in descending order (most recent first).
        // Takes the top 50 most recent logs to limit subsequent API calls for titles.
        const validLogs = logs
          .filter((item: any) => item.last_time_logged)
          .sort((a: any, b: any) => new Date(b.last_time_logged).getTime() - new Date(a.last_time_logged).getTime())
          .slice(0, 50)

        let completedFetches = 0; // Counter to track the number of completed title fetches.

        // Iterates through each of the top 50 logs to fetch its corresponding title based on ediid.
        validLogs.forEach((log: any) => {
          if (log.ediid) { // Ensure ediid exists before attempting to fetch title.
            this.httpClient
              .get<any>(`${this.apiURL}?ediid=${log.ediid}&include=title&exclude=_id`) // Fetch title for the specific EDIID.
              .subscribe({
                next: (titleData) => {
                  log.title = titleData?.ResultData?.[0]?.title || "Title Not Found" // Assign fetched title or a default placeholder.
                  completedFetches++; // Increment counter upon successful fetch.
                  // If all titles have been fetched, process and assign the final list.
                  if (completedFetches === validLogs.length) {
                    this.filterAndAssignRecentLogs(validLogs);
                  }
                },
                error: (error) => {
                  console.error(`Error fetching title for ediid ${log.ediid}:`, error)
                  log.title = 'Error Fetching Title' // Assign an error message if title fetch fails.
                  completedFetches++; // Increment counter even on error.
                  if (completedFetches === validLogs.length) {
                    this.filterAndAssignRecentLogs(validLogs);
                  }
                }
              });
          } else {
            log.title = 'EDIID Missing' // Assign a placeholder if ediid is missing.
            completedFetches++; // Increment counter for logs with missing EDIID.
            if (completedFetches === validLogs.length) {
              this.filterAndAssignRecentLogs(validLogs);
            }
          }
        });
      });
  }

  // Filters out logs with placeholder titles (not found/error/missing EDIID)
  // and assigns the top 5 valid logs to 'recentLogs' for display.
  filterAndAssignRecentLogs(logs: any[]): void {
    this.recentLogs = logs.filter(log =>
      log.title !== "Title Not Found" &&
      log.title !== "Error Fetching Title" &&
      log.title !== "EDIID Missing"
    )
    .slice(0, 5); // Take only the first 5 valid logs after filtering.
  }
}