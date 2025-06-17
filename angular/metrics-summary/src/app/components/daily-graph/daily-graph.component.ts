import { Component, OnInit, inject } from '@angular/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';

interface UsageMetric {
  pdrid: string;
  ediid: string;
  first_time_logged: string;
  last_time_logged: string;
  total_size_download: number;
  success_get: number;
  number_users: number;
  record_download: number;
}

Chart.register(...registerables);

@Component({
  selector: 'app-daily-graph',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './daily-graph.component.html',
  styleUrl: './daily-graph.component.css',
})
export class DailyGraphComponent implements OnInit {
  httpClient = inject(HttpClient);
  chart: Chart | undefined;
  filterMonth: string = '';
  datePipe = new DatePipe('en-US');

  allLogs: any[] = [];

  selectedMonthInput: string = '';
  private _actualMonth: number = new Date().getMonth();
  // currentMonth = new Date().getMonth();
  currentYear = new Date().getFullYear();
  get actualMonth(): number {
    return this._actualMonth;
  }

  set actualMonth(month: number) {
    if (month >= 0 && month <= 11) {
      this._actualMonth = month;
    } else {
      console.warn('Invalid month number. Keeping previous month.');
    }
  }

  ngOnInit() {
    this.fetchData();
  }

  applyFilter() {
    const monthInput = this.selectedMonthInput.trim().toLowerCase();
    let monthNumber: number | null = null;

    const parsedNumber = parseInt(monthInput, 10);
    if (!isNaN(parsedNumber)) {
      if (parsedNumber >= 1 && parsedNumber <= 12) {
        monthNumber = parsedNumber - 1;
      } else if (parsedNumber >= 0 && parsedNumber <= 11) {
        monthNumber = parsedNumber;
      }
    } else {
      const monthNames = [
        'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september',
        'october', 'november', 'december'
      ];
      const monthIndex = monthNames.indexOf(monthInput);
      if (monthIndex !== -1) {
        monthNumber = monthIndex
      }
    }

    if (monthNumber != null) {
      this.actualMonth = monthNumber;
      this.fetchData();
    } else {
      console.warn('Invalid month input:', this.selectedMonthInput);
      alert('Please enter a valid month name (e.g., "April") or number (1-12).');
    }
  }

  resetFilter() {
    this.selectedMonthInput = '';
    this.actualMonth = new Date().getMonth();
    this.fetchData();
  }

  fetchData() {
    this.httpClient
      .get<any>('https://data.nist.gov/rmm/usagemetrics/records')
      .subscribe(response => {
        const allLogs = response?.DataSetMetrics || [];

        const filteredLogs = allLogs.filter((log: any) => {
          const logDate = new Date(log.last_time_logged);
          return (
            logDate.getFullYear() === this.currentYear &&
            logDate.getMonth() === this.actualMonth
          );
        });

        this.allLogs = filteredLogs;
        this.updateChart(filteredLogs);
      },
      error => {
        console.error('Error fetching data:', error);
      });
  }

  private updateChart(logs: UsageMetric[]) {
    const daysInMonth = new Date(this.currentYear, this.actualMonth + 1, 0).getDate();

    const dailySuccessGets = Array(daysInMonth).fill(0);
    const dailyNumberUsers = Array(daysInMonth).fill(0);

    logs.forEach(log => {
      const date = new Date(log.last_time_logged);
      const dayIndex = date.getDate() - 1;

      dailySuccessGets[dayIndex] += log.success_get || 0;
      dailyNumberUsers[dayIndex] += log.number_users || 0;
    });

    const dailyCalculatedMetrics = dailySuccessGets.map((totalSuccess, index) => {
      const totalUsers = dailyNumberUsers[index];
      return totalUsers > 0 ? totalSuccess : 0;
    })

    const labels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`);

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: `Successful Gets (${this.datePipe.transform(new Date(this.currentYear, this.actualMonth), 'MMMM')})`,
          data: dailyCalculatedMetrics,
          backgroundColor: 'rgba(153, 102, 255, 0.6)',
          borderColor: 'rgba(153, 102, 255, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            title: {
              display: true,
              text: 'Day of Month',
              color: '#ffffff'
            },
            ticks: {
              color: '#ffffff'
            }
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Successful Gets',
              color: '#ffffff'
            },
            ticks: {
              color: '#ffffff'
            }
          }
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function(context) {
                let label = context.dataset.label || '';
                if (label) {
                  label += ': ';
                }
                if (context.parsed.y != null) {
                  label += context.parsed.y.toFixed(2);
                }
                return label;
              }
            }
          },
          legend: {
            labels: {
              color: '#ffffff'
            }
          }
        }
      }
    };

    const canvas = document.getElementById('MyChart2') as HTMLCanvasElement;
    if (canvas) {
      if (this.chart) this.chart.destroy();
      this.chart = new Chart(canvas, config);
    } else {
      console.error('Canvas element with ID "MyChart2" not found.');
    }
  }
}