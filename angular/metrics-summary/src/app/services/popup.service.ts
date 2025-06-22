import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PopupComponent } from '../components/popular-popup/popup.component';

@Injectable({
  providedIn: 'root' // Specifies that the service should be available application-wide.
})
export class PopupService {

  // Injects MatDialog service to interact with Angular Material dialogs.
  constructor(private dialog: MatDialog) { }

  // Opens the PopupComponent within an Angular Material dialog.
  openPopup(): void {
    this.dialog.open(PopupComponent, {
      width: '800px',  // Sets the width of the dialog.
      height: '400px' // Sets the height of the dialog.
    });
  }

  // Closes all currently open Angular Material dialogs.
  closePopup(): void {
    this.dialog.closeAll();
  }
}
