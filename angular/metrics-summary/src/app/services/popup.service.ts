import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PopupComponent } from '../components/popup/popup.component';

@Injectable({
  providedIn: 'root'
})
export class PopupService {

  constructor(private dialog: MatDialog) { }

  openPopup(): void {
    this.dialog.open(PopupComponent, {
      width: '800px',
      height: '400px'
    });
  }

  closePopup(): void {
    this.dialog.closeAll();
  }
}
