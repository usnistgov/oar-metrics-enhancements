import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataciteTestComponent } from './datacite-test.component';

describe('DataciteTestComponent', () => {
  let component: DataciteTestComponent;
  let fixture: ComponentFixture<DataciteTestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataciteTestComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataciteTestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
