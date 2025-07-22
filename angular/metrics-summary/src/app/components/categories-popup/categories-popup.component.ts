import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, mergeMap, of } from 'rxjs';
import { environment } from '../../../environments/environment.development';

// Defines the structure for displaying a category name and its count.
interface CategoryCount {
  name: string;  // The name of the category (e.g., "Biology", "Physics").
  count: number; // The number of times this category appeared in the filtered datasets.
}

@Component({
  selector: 'app-categories-popup',
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './categories-popup.component.html',
  styleUrl: './categories-popup.component.css'
})
export class CategoriesPopupComponent {
  httpClient = inject(HttpClient);
  mostPopularCategories: CategoryCount[] = []; // Stores the final list of top categories to display.
  fetchNumber: string = '5'; // Binds to the input field; determines how many top categories to fetch.
  apiUsageURL = environment.apiURLUsageRecord; // API endpoint for dataset usage statistics.
  apiURL = environment.apiURLRecords; // API endpoint for detailed dataset records (containing category info).

  ngOnInit(): void {
    this.applyFilter(); // Initial data load when the component starts.
  }

  // Validates the user's input for the number of categories and triggers data fetching.
  applyFilter() {
    const term = parseInt(this.fetchNumber, 10); // Convert input string to a number.
    // Check for invalid input (not a number, or zero/negative).
    if (isNaN(term) || term <= 0) {
      alert('Please enter a positive number for the filter'); // User feedback for invalid input.
      this.mostPopularCategories = []; // Clear current results.
      return; // Stop execution if input is invalid.
    }
    this.fetchMostPopular(term); // Proceed to fetch data with the validated number.
  }

  // Resets the filter input to its default value (5) and re-applies the filter.
  resetFilter() {
    this.fetchNumber = '5'; // Set input back to default.
    this.applyFilter(); // Trigger data fetch with the default value.
  }

  // Fetches and processes data to determine the most popular categories based on download metrics.
  fetchMostPopular(amount: number): void {
    this.mostPopularCategories = []; // Clear previous results before starting a new fetch.

    this.httpClient
      .get<any>(this.apiUsageURL) // Fetch initial usage metrics data.
      .pipe(
        map((data) => data?.DataSetMetrics || []), // Extract the 'DataSetMetrics' array from the response.
        map((logs: any[]) =>
          logs.filter((item: any) => item.last_time_logged && item.ediid) // Filter out logs missing essential data.
              .sort((a: any, b: any) => b.record_download - a.record_download) // Sort by download count (descending).
              .slice(0, 100) // Take only the top 100 most downloaded logs to limit subsequent API calls.
        ),
        // For each of the top 100 logs, fetch its detailed record to get category information.
        mergeMap((topSortedLogs: any[]) => {
          if (topSortedLogs.length === 0) {
            return of([]); // If no top logs, return an empty observable.
          }
          // Create an array of HTTP observables, one for each detailed record request.
          const recordRequests = topSortedLogs.map((log: any) =>
            this.httpClient
              .get<any>(`${this.apiURL}/${log.ediid}`) // Fetch detailed record by EDIID.
              .pipe(
                // Handle errors for individual record fetches.
                catchError((error => {
                  console.warn(`Error fetching record for ediid ${log.ediid}:`, error);
                  return of(null); // Return null for failed requests so forkJoin can still complete.
                }))
              )
          );
          return forkJoin(recordRequests); // Wait for all detailed record fetches to complete in parallel.
        }),
        // Process the fetched records to count category occurrences.
        map((records: any[]) => {
          const categoryCounts: { [key: string]: number } = {}; // Object to store category counts.
          records.forEach((record) => {
            if (!record) return; // Skip any records that failed to fetch (returned null).

            let categoryFound = false; // Flag to check if a category was found for the current record.

            // Prioritize 'topic' field for category tags if available.
            if (record.topic && Array.isArray(record.topic) && record.topic.length > 0) {
              record.topic.forEach((topicItem: any) => {
                if (typeof topicItem === 'object' && topicItem !== null && 'tag' in topicItem) {
                  const tagName = topicItem.tag.trim();
                  if (tagName) {
                    categoryCounts[tagName] = (categoryCounts[tagName] || 0) + 1; // Increment count for topic tag.
                    categoryFound = true; // Mark that a category was found.
                  }
                }
              });
            }
            // Fallback to 'theme' if no 'topic' tags were found for this record.
            if (!categoryFound && record.theme && Array.isArray(record.theme) && record.theme.length > 0) {
              record.theme.forEach((themeItem: string) => {
                // Extract the actual theme name, handling "Category: Subcategory" format.
                const themeName = themeItem.includes(':') ? themeItem.split(':')[1]?.trim() : themeItem.trim();
                if (themeName) {
                  categoryCounts[themeName] = (categoryCounts[themeName] || 0) + 1; // Increment count for theme.
                }
              });
            }
          });
          // Convert the category counts map into a sorted array of CategoryCount objects.
          return Object.keys(categoryCounts)
            .map((name) => ({ name, count: categoryCounts[name] })) // Transform into array of objects.
            .sort((a, b) => b.count - a.count) // Sort by count in descending order.
            .slice(0, amount); // Take only the top 'amount' categories as specified by the filter.
        }),
        // Catch any errors that occur during the initial usage metrics API call or subsequent processing.
        catchError((error) => {
          console.error('Error fetching overall popular categories:', error); // Log the error.
          this.mostPopularCategories = []; // Clear results on error.
          return of([]); // Return an empty observable to complete the stream gracefully.
        })
      )
      // Subscribe to the final Observable to get the processed top categories.
      .subscribe((topCategories: CategoryCount[]) => {
        this.mostPopularCategories = topCategories; // Assign the fetched and processed categories to the component property.
      });
  }
}