import { color } from 'chart.js/helpers';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';

Chart.register(...registerables);

@Component({
  selector: 'app-monthly-graph',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './monthly-graph.component.html',
  styleUrl: './monthly-graph.component.css',
})
export class MonthlyGraphComponent implements OnInit {
  httpClient = inject(HttpClient);
  chart: any;

  rawData: any[] = [];
  filterMonthYear: string = '';

  ngOnInit(): void {
    this.fetchDataAndCreateChart();
  }

  fetchDataAndCreateChart() {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/repo')
      .subscribe((data) => {
        this.rawData = data?.RepoMetrics || [];
        this.updateChart(this.rawData);
      });
  }

  applyFilter() {
    const term = this.filterMonthYear.toLowerCase();
    const filteredData = this.rawData.filter((item: any) =>
      item.month_year?.toLowerCase().includes(term)
    );

    this.updateChart(filteredData);
  }

  resetFilter() {
    this.filterMonthYear = '';
    this.updateChart(this.rawData);
  }

  updateChart(data: any[]) {
    const labels = data.map(item => item.month_year || 'Unknown');
    const values = data.map(item => item.success_download || 0);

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
          responsive: true,
          aspectRatio: 2,
          scales: {
            x: {
              title: {
                display: true,
                text: 'Dates',
                color: '#ffffff'
              },
              ticks: {
                color: '#ffffff'
              }
            },
            y: {
              title: {
                display: true,
                text: 'Successful Downloads',
                color: '#ffffff'
              },
              ticks: {
                color: '#ffffff'
              },
              beginAtZero: true
            },
          },
          plugins: {
            legend: {
              labels: {
                color: '#ffffff'
              }
            }
          }
        }
      };

      const canvas = document.getElementById('MyChart1') as HTMLCanvasElement;
      if (canvas) {
        if (this.chart) {
          this.chart.destroy();
        }
        this.chart = new Chart(canvas, config);
      }
  }
}