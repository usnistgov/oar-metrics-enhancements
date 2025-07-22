import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Component, inject } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MonthlyDownloadsPopupComponent } from '../monthly-downloads-popup/monthly-downloads-popup.component';
import { environment } from '../../../environments/environment.development';

Chart.register(...registerables); // Registers all necessary Chart.js components (e.g., bar charts, lines, scales).

@Component({
  selector: 'app-monthly-downloads',
  imports: [CommonModule, HttpClientModule, FormsModule, MonthlyDownloadsPopupComponent],
  templateUrl: './monthly-downloads.component.html',
  styleUrl: './monthly-downloads.component.css'
})
export class MonthlyDownloadsComponent {
  httpClient = inject(HttpClient);
  chart: any; // Holds the Chart.js instance, allowing it to be destroyed and recreated.
  apiURL = environment.apiURLRepo; // API endpoint for fetching repository metrics.

  rawData: any[] = []; // Stores the raw, unfiltered data fetched from the API.
  filterMonthYear: string = ''; // Binds to the search input; used to filter chart data by month/year.

  ngOnInit(): void {
    this.fetchDataAndCreateChart(); // Fetches data and initializes the chart when the component loads.
  }

  // Fetches repository usage metrics from the API and then updates the chart with this data.
  fetchDataAndCreateChart() {
    this.httpClient
      .get<any>(this.apiURL) // Make HTTP GET request to the repository metrics API.
      .subscribe((data) => {
        this.rawData = data?.RepoMetrics || []; // Assign fetched data to rawData, defaulting to an empty array.
        this.updateChart(this.rawData); // Update the chart, initially displaying all raw data.
      });
  }

  // Applies a filter to the chart data based on the user's input for month/year.
  applyFilter() {
    const term = this.filterMonthYear.toLowerCase(); // Get the filter term and convert to lowercase for case-insensitive search.
    // Filter rawData to include only items where 'month_year' contains the search term.
    const filteredData = this.rawData.filter((item: any) =>
      item.month_year?.toLowerCase().includes(term)
    );

    this.updateChart(filteredData); // Update the chart with the newly filtered data.
  }

  // Resets the filter input and displays all original data on the chart.
  resetFilter() {
    this.filterMonthYear = ''; // Clear the filter input field.
    this.updateChart(this.rawData); // Update the chart with the original, unfiltered raw data.
  }

  // Configures and renders the Chart.js bar graph based on the provided data.
  updateChart(data: any[]) {
    const labels = data.map(item => item.month_year || 'Unknown'); // Extract 'month_year' for X-axis labels, default to 'Unknown'.
    const values = data.map(item => item.success_download || 0); // Extract 'success_download' counts for Y-axis values, default to 0.

    // Define the Chart.js configuration for a bar chart.
    const config: ChartConfiguration<'bar'> = {
      type: 'bar', // Specifies the chart type as a bar graph.
      data: {
        labels, // X-axis labels (dates).
        datasets: [{
          label: 'Number of Downloads', // Label for the dataset in the legend.
          data: values, // Y-axis values (download counts).
          backgroundColor: 'rgba(75, 192, 192, 0.6)', // Bar fill color.
          borderColor: 'rgba(75, 192, 192, 1)', // Bar border color.
          borderWidth: 1 // Bar border width.
        }]
      },
      options: {
        responsive: true, // Allows the chart to resize with its container.
        aspectRatio: 2,   // Sets the aspect ratio (width / height) of the chart.
        scales: {
          x: {
            title: {
              display: true,
              text: 'Dates', // X-axis title.
              color: '#ffffff' // Color of the X-axis title.
            },
            ticks: {
              color: '#ffffff' // Color of the X-axis tick labels.
            }
          },
          y: {
            title: {
              display: true,
              text: 'Number of Downloads', // Y-axis title.
              color: '#ffffff' // Color of the Y-axis title.
            },
            ticks: {
              color: '#ffffff' // Color of the Y-axis tick labels.
            },
            beginAtZero: true // Ensures the Y-axis scale starts at 0.
          },
        },
        plugins: {
          legend: {
            labels: {
              color: '#ffffff' // Color of the legend labels.
            }
          }
        }
      }
    };

    const canvas = document.getElementById('MyChart4') as HTMLCanvasElement; // Get the canvas element by its ID.
    if (canvas) {
      if (this.chart) {
        this.chart.destroy(); // Destroy any existing Chart.js instance to prevent memory leaks and conflicts.
      }
      this.chart = new Chart(canvas, config); // Create a new Chart.js instance on the canvas with the defined configuration.
    }
  }
}