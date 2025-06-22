import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';
import { MonthlyPopupComponent } from '../monthly-popup/monthly-popup.component';

Chart.register(...registerables); // Registers all necessary Chart.js components.

@Component({
  selector: 'app-monthly-graph',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, MonthlyPopupComponent], // Imports required modules and the child component.
  templateUrl: './monthly-graph.component.html',
  styleUrl: './monthly-graph.component.css',
})
export class MonthlyGraphComponent implements OnInit {
  httpClient = inject(HttpClient);
  chart: any; // Holds the Chart.js instance.

  rawData: any[] = []; // Stores the raw data fetched from the API before any filtering.
  filterMonthYear: string = ''; // Binds to the search input for filtering.

  ngOnInit(): void {
    this.fetchDataAndCreateChart(); // Fetches data and initializes the chart on component load.
  }

  // Fetches repository usage metrics and then updates the chart.
  fetchDataAndCreateChart() {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/repo')
      .subscribe((data) => {
        this.rawData = data?.RepoMetrics || []; // Assigns fetched data, defaulting to empty array.
        this.updateChart(this.rawData); // Updates the chart with the raw data.
      });
  }

  // Applies a filter to the chart data based on user input for month/year.
  applyFilter() {
    const term = this.filterMonthYear.toLowerCase();
    const filteredData = this.rawData.filter((item: any) =>
      item.month_year?.toLowerCase().includes(term) // Filters data where 'month_year' includes the search term.
    );

    this.updateChart(filteredData); // Updates the chart with the filtered data.
  }

  // Resets the filter and displays all original data on the chart.
  resetFilter() {
    this.filterMonthYear = ''; // Clears the filter input.
    this.updateChart(this.rawData); // Updates the chart with the original raw data.
  }

  // Configures and renders the Chart.js bar graph.
  updateChart(data: any[]) {
    const labels = data.map(item => item.month_year || 'Unknown'); // Extracts month/year as chart labels.
    const values = data.map(item => item.success_download || 0); // Extracts successful download counts as chart values.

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
        aspectRatio: 2,   // Defines the aspect ratio (width/height) of the chart.
        scales: {
          x: {
            title: {
              display: true,
              text: 'Dates',
              color: '#ffffff' // Sets X-axis title color.
            },
            ticks: {
              color: '#ffffff' // Sets X-axis tick label color.
            }
          },
          y: {
            title: {
              display: true,
              text: 'Successful Downloads',
              color: '#ffffff' // Sets Y-axis title color.
            },
            ticks: {
              color: '#ffffff' // Sets Y-axis tick label color.
            },
            beginAtZero: true // Ensures the Y-axis starts at 0.
          },
        },
        plugins: {
          legend: {
            labels: {
              color: '#ffffff' // Sets legend label color.
            }
          }
        }
      }
    };

    const canvas = document.getElementById('MyChart1') as HTMLCanvasElement; // Gets the chart canvas element.
    if (canvas) {
      if (this.chart) {
        this.chart.destroy(); // Destroys existing chart instance before creating a new one.
      }
      this.chart = new Chart(canvas, config); // Creates a new Chart.js instance.
    }
  }
}
