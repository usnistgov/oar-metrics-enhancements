import { Component } from '@angular/core';
import { CurrentDateComponent } from '../current-date/current-date.component';
import { MonthlyGraphComponent } from '../monthly-graph/monthly-graph.component';
import { LatestDownloadsComponent } from "../latest-downloads/latest-downloads.component";
import { MostPopularComponent } from '../most-popular/most-popular.component';
import { DailyGraphComponent } from '../daily-graph/daily-graph.component';
import { PopularCategoriesComponent } from '../popular-categories/popular-categories.component';

@Component({
  selector: 'app-dashboard',
  imports: [CurrentDateComponent, MonthlyGraphComponent, LatestDownloadsComponent, MostPopularComponent, DailyGraphComponent, PopularCategoriesComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {

}
