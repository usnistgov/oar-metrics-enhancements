import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-current-date',
  imports: [CommonModule],
  templateUrl: './current-date.component.html',
  styleUrl: './current-date.component.css'
})
export class CurrentDateComponent implements OnInit {
  currentDate: Date; // Property to hold the current Date object.

  // Lifecycle hook: Called after the component has been initialized.
  ngOnInit(): void {
    this.updateCurrentDate(); // Initiates the continuous date update.
  }

  constructor() {
    this.currentDate = new Date(); // Initializes currentDate when the component is created.
  }

  // Method to update the 'currentDate' property every second using setInterval.
  updateCurrentDate(): void {
    setInterval(() => {
      this.currentDate = new Date(); // Updates the date, which will trigger UI refresh if bound.
    }, 1000); // Updates every 1000 milliseconds (1 second).
  }
}
