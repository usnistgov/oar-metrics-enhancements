import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';

Chart.register(...registerables); // Registers all necessary Chart.js components for use.

@Component({
  selector: 'app-monthly-popup',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './monthly-popup.component.html',
  styleUrl: './monthly-popup.component.css'
})
export class MonthlyPopupComponent implements OnInit{
  httpClient = inject(HttpClient);
  chart: any; // Holds the Chart.js instance.

  rawData: any[] = []; // Stores the raw data fetched from the API.
  filterMonthYear: string = ''; // Binds to the search input for filtering.

  ngOnInit(): void {
    this.fetchDataAndCreateChart(); // Fetches data and initializes the chart when the component loads.
  }

  // Fetches repository usage metrics and then updates the chart.
  fetchDataAndCreateChart() {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/repo')
      .subscribe((data) => {
        this.rawData = data?.RepoMetrics || []; // Assigns fetched data, defaulting to an empty array.
        this.updateChart(this.rawData); // Updates the chart with the initially fetched data.
      });
  }

  // Filters the chart data based on user input (month/year) and re-renders the chart.
  applyFilter() {
    const term = this.filterMonthYear.toLowerCase();
    const filteredData = this.rawData.filter((item: any) =>
      item.month_year?.toLowerCase().includes(term) // Filters items where 'month_year' contains the search term.
    );

    this.updateChart(filteredData); // Updates the chart with the filtered data.
  }

  // Resets the filter input and displays all original data on the chart.
  resetFilter() {
    this.filterMonthYear = ''; // Clears the filter input.
    this.updateChart(this.rawData); // Resets the chart to show all raw data.
  }

  // Configures and renders the Chart.js bar graph using the provided data.
  updateChart(data: any[]) {
    const labels = data.map(item => item.month_year || 'Unknown'); // Extracts month/year strings for X-axis labels.
    const values = data.map(item => item.success_download || 0); // Extracts download counts for Y-axis values.

    const config: ChartConfiguration<'bar'> = {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Successful Downloads',
            data: values,
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true, // Makes the chart resize with its container.
          aspectRatio: 2,   // Sets the chart's aspect ratio (width/height).
          scales: {
            x: {
              title: {
                display: true,
                text: 'Dates',
                color: 'black'
              },
              ticks: {
                color: 'black'
              }
            },
            y: {
              title: {
                display: true,
                text: 'Successful Downloads',
                color: 'black'
              },
              ticks: {
                color: 'black'
              },
              beginAtZero: true // Ensures the Y-axis starts from zero.
            },
          },
          plugins: {
            legend: {
              labels: {
                color: 'black' // Sets the color of legend labels.
              }
            }
          }
        }
      };

      const canvas = document.getElementById('MyChart3') as HTMLCanvasElement; // Gets the canvas element for rendering the chart.
      if (canvas) {
        if (this.chart) {
          this.chart.destroy(); // Destroys any existing chart instance to prevent memory leaks/overlaps.
        }
        this.chart = new Chart(canvas, config); // Creates a new Chart.js instance on the canvas.
      }
  }
}