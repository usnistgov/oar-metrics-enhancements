import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { CategoriesPopupComponent } from '../categories-popup/categories-popup.component';
import { environment } from '../../../environments/environment.development';

// Defines the structure for a category with its name and count.
interface CategoryCount {
  name: string;  // The name of the scientific domain or category.
  count: number; // The number of times this category appears in the top downloaded datasets.
}

@Component({
  selector: 'app-popular-science-domains',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, CategoriesPopupComponent], // Imports necessary Angular modules and a child component.
  templateUrl: './popular-science-domains.component.html',
  styleUrl: './popular-science-domains.component.css'
})
export class PopularScienceDomainsComponent implements OnInit {
  httpClient = inject(HttpClient); // Injects HttpClient for making API calls.
  mostPopularCategories: CategoryCount[] = []; // Stores the final list of popular categories to be displayed.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for fetching dataset usage metrics.
  apiURL = environment.apiURLRecords; // API endpoint for fetching detailed dataset records (containing category info).

  ngOnInit(): void {
    this.fetchMostPopularCategories(); // Initiates the data fetching and processing when the component is initialized.
  }

  // Fetches usage metrics, then details of top records, and finally aggregates categories.
  fetchMostPopularCategories(): void {
    this.mostPopularCategories = []; // Clears any previously loaded categories before a new fetch.

    this.httpClient
      .get<any>(this.apiUsageURL) // 1. Fetch overall usage metrics records (e.g., download counts for all datasets).
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the 'DataSetMetrics' array from the API response.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged && item.ediid) // Filters for valid log entries (must have timestamp and EDIID).
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts logs by 'record_download' in descending order (most downloaded first).
              .slice(0, 100) // Takes only the top 100 most downloaded records to reduce the number of subsequent API calls.
        ),
        // Uses mergeMap to make a subsequent API call for each of the top 100 logs to fetch their detailed metadata.
        mergeMap((topSortedLogs: any[]) => {
          if (topSortedLogs.length === 0) {
            return of([]); // If no relevant logs are found, return an empty observable to prevent further operations.
          }

          // Maps each of the top records to an HTTP request to fetch its detailed metadata (which contains category info).
          const recordRequests = topSortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`${this.apiURL}/${log.ediid}`) // Fetch detailed record by EDIID.
              .pipe(
                // Catches errors for individual record fetches. Returns `null` for a failed request,
                // allowing `forkJoin` to complete without breaking the entire stream.
                catchError((error => {
                  console.warn(`Error fetching record for ediid ${log.ediid}:`, error);
                  return of(null); // Return null for a failed record fetch.
                }))
              )
          );

          return forkJoin(recordRequests); // Waits for all detailed record fetches to complete in parallel.
        }),
        // Processes the fetched records to count occurrences of categories (found in 'topic' or 'theme' fields).
        map((records: any[]) => {
          const categoryCounts: { [key: string]: number } = {}; // Object to store category name and its count.

          records.forEach((record) => {
            if (!record) return; // Skips records that failed to fetch (i.e., returned null from `catchError`).

            let categoryFound = false; // Flag to track if a category was found from the 'topic' field for the current record.

            // Prioritizes extracting categories from the 'topic' field if available and properly structured.
            if (record.topic && Array.isArray(record.topic) && record.topic.length > 0) {
              record.topic.forEach((topicItem: any) => {
                if (typeof topicItem === 'object' && topicItem !== null && 'tag' in topicItem) {
                  const tagName = topicItem.tag.trim();
                  if (tagName) {
                    categoryCounts[tagName] = (categoryCounts[tagName] || 0) + 1; // Increment count for the topic tag.
                    categoryFound = true; // Indicates a category was found from 'topic'.
                  }
                }
              });
            }

            // Falls back to 'theme' field if no 'topic' tags were found for the current record.
            if (!categoryFound && record.theme && Array.isArray(record.theme) && record.theme.length > 0) {
              record.theme.forEach((themeItem: string) => {
                // Extracts the actual theme name, handling formats like "Category: Subcategory".
                const themeName = themeItem.includes(':') ? themeItem.split(':')[1]?.trim() : themeItem.trim();
                if (themeName) {
                    categoryCounts[themeName] = (categoryCounts[themeName] || 0) + 1; // Increment count for the theme.
                }
              });
            }
          });

          // Converts the category counts map (object) to an array of CategoryCount objects.
          // Sorts them by count in descending order (most popular first).
          // Takes only the top 5 most frequent categories for display.
          return Object.keys(categoryCounts)
            .map((name) => ({ name, count: categoryCounts[name] }))
            .sort((a, b) => b.count - a.count) // Sorts by count, descending.
            .slice(0, 5); // Selects only the top 5 most frequent categories.
        }),
        // Catches any errors that occur at the initial API call stage or within the main RxJS pipeline.
        catchError((error) => {
          console.error('Error fetching overall popular categories:', error); // Log the error for debugging.
          this.mostPopularCategories = []; // Clears the list on error to indicate no data is available.
          return of([]); // Returns an empty observable to ensure the stream completes gracefully.
        })
      )
      .subscribe((topCategories: CategoryCount[]) => {
        // Assigns the final, processed list of top categories to the component property for display.
        this.mostPopularCategories = topCategories;
      });
  }
}