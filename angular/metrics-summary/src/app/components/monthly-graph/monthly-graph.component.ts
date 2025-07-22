import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
import { MonthlyPopupComponent } from '../monthly-popup/monthly-popup.component';
import { environment } from '../../../environments/environment.development';

Chart.register(...registerables); // Registers all necessary Chart.js components (e.g., bar charts, tooltips, legends).

@Component({
  selector: 'app-monthly-graph',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, MonthlyPopupComponent], // Imports required Angular modules and a child component.
  templateUrl: './monthly-graph.component.html',
  styleUrl: './monthly-graph.component.css',
})
export class MonthlyGraphComponent implements OnInit {
  httpClient = inject(HttpClient); // Injects HttpClient for making API calls.
  chart: any; // Holds the Chart.js instance for the bar graph.
  apiURL = environment.apiURLRepo; // API endpoint for fetching repository metrics data.

  rawData: any[] = []; // Stores the raw, unfiltered data fetched from the API.
  filterMonthYear: string = ''; // Binds to the search input field; used to filter chart data by month/year.

  ngOnInit(): void {
    this.fetchDataAndCreateChart(); // Fetches data and initializes the chart when the component loads.
  }

  // Fetches repository usage metrics from the API and then updates the chart.
  fetchDataAndCreateChart() {
    this.httpClient
      .get<any>(this.apiURL) // Make HTTP GET request to the repository metrics API.
      .subscribe((data) => {
        this.rawData = data?.RepoMetrics || []; // Assigns fetched data to rawData, defaulting to an empty array if not found.
        this.updateChart(this.rawData); // Updates the chart, initially displaying all raw data.
      });
  }

  // Applies a filter to the chart data based on the user's input for month/year.
  applyFilter() {
    const term = this.filterMonthYear.toLowerCase(); // Get the filter term and convert to lowercase for case-insensitive search.
    // Filter rawData to include only items where 'month_year' property contains the search term.
    const filteredData = this.rawData.filter((item: any) =>
      item.month_year?.toLowerCase().includes(term)
    );

    this.updateChart(filteredData); // Updates the chart with the newly filtered data.
  }

  // Resets the filter input and displays all original data on the chart.
  resetFilter() {
    this.filterMonthYear = ''; // Clears the filter input field.
    this.updateChart(this.rawData); // Updates the chart with the original, unfiltered raw data.
  }

  // Configures and renders the Chart.js bar graph using the provided data.
  updateChart(data: any[]) {
    const labels = data.map(item => item.month_year || 'Unknown'); // Extracts 'month_year' strings for X-axis labels, defaulting to 'Unknown'.
    const values = data.map(item => (Math.pow(10, -12) * item.total_size) || 0); // Extracts 'total_size' and converts to Terabytes (TB) for Y-axis values, defaulting to 0.

    // Define the Chart.js configuration for a bar chart.
    const config: ChartConfiguration<'bar'> = {
      type: 'bar', // Specifies the chart type as a bar graph.
      data: {
        labels, // X-axis labels (e.g., "2023-01").
        datasets: [{
          label: 'Total Download Size', // Label for this dataset in the chart legend.
          data: values, // Data points for the bars (total download size in TB).
          backgroundColor: 'rgba(75, 192, 192, 0.6)', // Fill color of the bars.
          borderColor: 'rgba(75, 192, 192, 1)', // Border color of the bars.
          borderWidth: 1 // Width of the bar borders.
        }]
      },
      options: {
        responsive: true, // Makes the chart automatically adjust to its container's size.
        aspectRatio: 2,   // Sets the chart's aspect ratio (width divided by height).
        scales: {
          x: {
            title: {
              display: true,
              text: 'Dates', // Title for the X-axis.
              color: '#ffffff' // Color of the X-axis title.
            },
            ticks: {
              color: '#ffffff' // Color of the X-axis tick labels.
            }
          },
          y: {
            title: {
              display: true,
              text: 'Total Download Size (TB)', // Title for the Y-axis.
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

    const canvas = document.getElementById('MyChart1') as HTMLCanvasElement; // Get the canvas element by its ID for rendering the chart.
    if (canvas) {
      if (this.chart) {
        this.chart.destroy(); // Destroy any existing Chart.js instance to prevent memory leaks and overlaps.
      }
      this.chart = new Chart(canvas, config); // Create a new Chart.js instance on the canvas with the defined configuration.
    }
  }
}