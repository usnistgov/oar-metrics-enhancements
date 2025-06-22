import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';

// Defines the structure for displaying a category name and its count.
interface CategoryCount {
  name: string;
  count: number;
}

@Component({
  selector: 'app-categories-popup',
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './categories-popup.component.html',
  styleUrl: './categories-popup.component.css'
})
export class CategoriesPopupComponent {
  httpClient = inject(HttpClient);
  mostPopularCategories: CategoryCount[] = [];
  fetchNumber: string = '5'; // Holds the user-defined number of categories to fetch.

  ngOnInit(): void {
    this.applyFilter(); // Automatically applies the filter on component initialization.
  }

  // Validates the user's input for the number of categories and triggers data fetching.
  applyFilter() {
    const term = parseInt(this.fetchNumber, 10);
    if (isNaN(term) || term <= 0) {
      alert('Please enter a positive number for the filter');
      this.mostPopularCategories = []; // Clear results if input is invalid.
      return;
    }
    this.fetchMostPopular(term);
  }

  // Resets the filter input to its default and re-applies it.
  resetFilter() {
    this.fetchNumber = '5';
    this.applyFilter();
  }

  // Fetches and processes data to determine the most popular categories based on download metrics.
  fetchMostPopular(amount: number): void {
    this.mostPopularCategories = []; // Clears previous results before new fetch.

    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records') // Fetches usage metrics.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extracts DataSetMetrics or an empty array.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged && item.ediid) // Filters for valid log entries.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sorts by download count.
              .slice(0, 100) // Takes only the top 100 most downloaded logs to limit subsequent API calls.
        ),
        mergeMap((topSortedLogs: any[]) => {
          if (topSortedLogs.length === 0) {
            return of([]); // Returns an empty observable if no logs found.
          }
          // Creates an array of HTTP requests to fetch detailed record data for each top log.
          const recordRequests = topSortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`https://data.nist.gov/rmm/records/${log.ediid}`)
              .pipe(
                catchError((error => {
                  console.warn(`Error fetching record for ediid ${log.ediid}:`, error);
                  return of(null); // Returns null for failed requests to allow forkJoin to complete.
                }))
              )
          );
          return forkJoin(recordRequests); // Waits for all record requests to complete in parallel.
        }),
        map((records: any[]) => {
          const categoryCounts: { [key: string]: number } = {};
          records.forEach((record) => {
            if (!record) return; // Skips records that failed to fetch.

            let categoryFound = false;

            // Prioritizes 'topic' field for category tags.
            if (record.topic && Array.isArray(record.topic) && record.topic.length > 0) {
              record.topic.forEach((topicItem: any) => {
                if (typeof topicItem === 'object' && topicItem !== null && 'tag' in topicItem) {
                  const tagName = topicItem.tag.trim();
                  if (tagName) {
                    categoryCounts[tagName] = (categoryCounts[tagName] || 0) + 1;
                    categoryFound = true; // Marks that a category was found.
                  }
                }
              });
            }
            // Fallback to 'theme' if no 'topic' tags were found for this record.
            if (!categoryFound && record.theme && Array.isArray(record.theme) && record.theme.length > 0) {
              record.theme.forEach((themeItem: string) => {
                // Extracts the actual theme name, handling "Category: Subcategory" format.
                const themeName = themeItem.includes(':') ? themeItem.split(':')[1]?.trim() : themeItem.trim();
                if (themeName) {
                  categoryCounts[themeName] = (categoryCounts[themeName] || 0) + 1;
                }
              });
            }
          });
          // Converts the category counts map into a sorted array of CategoryCount objects.
          return Object.keys(categoryCounts)
            .map((name) => ({ name, count: categoryCounts[name] }))
            .sort((a, b) => b.count - a.count) // Sorts by count in descending order.
            .slice(0, amount); // Takes only the top 'amount' categories.
        }),
        // Catches errors from the initial usage metrics API call.
        catchError((error) => {
          console.error('Error fetching overall popular categories:', error);
          this.mostPopularCategories = []; // Clears results on error.
          return of([]); // Returns an empty observable to gracefully complete the stream.
        })
      )
      // Subscribes to the final Observable to get the processed top categories.
      .subscribe((topCategories: CategoryCount[]) => {
        this.mostPopularCategories = topCategories; // Assigns the results to the component property.
      });
  }
}
