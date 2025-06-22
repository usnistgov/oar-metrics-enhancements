import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonthlyPopupComponent } from './monthly-popup.component';

describe('MonthlyPopupComponent', () => {
  let component: MonthlyPopupComponent;
  let fixture: ComponentFixture<MonthlyPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonthlyPopupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonthlyPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
