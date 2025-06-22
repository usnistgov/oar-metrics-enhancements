import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { CategoriesPopupComponent } from '../categories-popup/categories-popup.component';

// Defines the structure for a category with its name and count.
interface CategoryCount {
  name: string;
  count: number;
}

@Component({
  selector: 'app-popular-categories',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, CategoriesPopupComponent], // Imports necessary Angular modules and a child component.
  templateUrl: './popular-categories.component.html',
  styleUrl: './popular-categories.component.css'
})
export class PopularCategoriesComponent implements OnInit {
  httpClient = inject(HttpClient);
  mostPopularCategories: CategoryCount[] = []; // Stores the final list of popular categories to be displayed.

  ngOnInit(): void {
    this.fetchMostPopularCategories(); // Initiates the data fetching process when the component is initialized.
  }

  // Fetches usage metrics, then details of top records, and finally aggregates categories.
  fetchMostPopularCategories(): void {
    this.mostPopularCategories = []; // Clears any previously loaded categories.

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records') // 1. Fetch overall usage metrics records.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts the 'DataSetMetrics' array.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged && item.ediid) // Filters for valid log entries with a last logged time and EDIID.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts by 'record_download' in descending order.
              .slice(0, 100) // Takes the top 100 most downloaded records to process further.
        ),
        mergeMap((topSortedLogs: any[]) => {
          if (topSortedLogs.length === 0) {
            return of([]); // If no relevant logs, return an empty observable to prevent further operations.
          }

          // Maps each of the top records to an HTTP request to fetch its detailed metadata.
          const recordRequests = topSortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records/${log.ediid}`)
              .pipe(
                // Catches errors for individual record fetches, allowing the forkJoin to complete.
                catchError((error => {
                  console.warn(`Error fetching record for ediid ${log.ediid}:`, error);
                  return of(null); // Returns null for a failed record fetch.
                }))
              )
          );

          return forkJoin(recordRequests); // Waits for all detailed record fetches to complete in parallel.
        }),
        // Processes the fetched records to count occurrences of categories (topics/themes).
        map((records: any[]) => {
          const categoryCounts: { [key: string]: number } = {};

          records.forEach((record) => {
            if (!record) return; // Skips records that failed to fetch (returned null).

            let categoryFound = false;

            // Prioritizes extracting categories from the 'topic' field if available.
            if (record.topic && Array.isArray(record.topic) && record.topic.length > 0) {
              record.topic.forEach((topicItem: any) => {
                if (typeof topicItem === 'object' && topicItem !== null && 'tag' in topicItem) {
                  const tagName = topicItem.tag.trim();
                  if (tagName) {
                    categoryCounts[tagName] = (categoryCounts[tagName] || 0) + 1;
                    categoryFound = true; // Indicates a category was found from 'topic'.
                  }
                }
              });
            }

            // Falls back to 'theme' field if no 'topic' tags were found for the current record.
            if (!categoryFound && record.theme && Array.isArray(record.theme) && record.theme.length > 0) {
              record.theme.forEach((themeItem: string) => {
                // Extracts the actual theme name, handling "Category: Subcategory" formats.
                const themeName = themeItem.includes(':') ? themeItem.split(':')[1]?.trim() : themeItem.trim();
                if (themeName) {
                    categoryCounts[themeName] = (categoryCounts[themeName] || 0) + 1;
                }
              });
            }
          });

          // Converts the category counts map to an array of CategoryCount objects,
          // sorts them by count in descending order, and takes the top 5.
          return Object.keys(categoryCounts)
            .map((name) => ({ name, count: categoryCounts[name] }))
            .sort((a, b) => b.count - a.count) // Sorts by count, descending.
            .slice(0, 5); // Selects only the top 5 most frequent categories.
        }),
        // Catches any errors that occur at the initial API call stage.
        catchError((error) => {
          console.error('Error fetching overall popular categories:', error);
          this.mostPopularCategories = []; // Clears the list on error.
          return of([]); // Returns an empty observable to ensure the stream completes gracefully.
        })
      )
      .subscribe((topCategories: CategoryCount[]) => {
        // Assigns the final, processed list of top categories to the component property.
        this.mostPopularCategories = topCategories;
      });
  }
}