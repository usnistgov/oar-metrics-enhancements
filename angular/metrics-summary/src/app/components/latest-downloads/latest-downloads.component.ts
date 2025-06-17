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
  recentLogs: any[] = [];

  ngOnInit(): void {
    this.fetchLatestDownloads();
  }

  fetchLatestDownloads(): void {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records')
      .subscribe((data) => {
        const logs = data?.DataSetMetrics || [];

        // filter null dates and sort by most recent
        const validLogs = logs
          .filter((item: any) => item.last_time_logged)
          .sort((a: any, b: any) => new Date(b.last_time_logged).getTime() - new Date(a.last_time_logged).getTime())
          .slice(0, 5)

        validLogs.forEach((log: any) => {
          if (log.ediid) {
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records?ediid=${log.ediid}&include=title&exclude=_id`)
              .subscribe({
                next: (titleData) => {
                  log.title = titleData?.ResultData?.[0]?.title || "Title Not Found"
                },
                error: (error) => {
                  console.error(`Error fetching title for ediid ${log.ediid}:`, error)
                  log.title = 'Error Fetching Title'
                }
              });
          } else {
            log.title = 'EDIID Missing'
          }
        });

        this.recentLogs = validLogs
      });
  }
}
