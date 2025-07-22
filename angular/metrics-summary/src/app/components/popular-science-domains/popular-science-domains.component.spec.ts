import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopularScienceDomainsComponent } from './popular-science-domains.component';

describe('PopularScienceDomainsComponent', () => {
  let component: PopularScienceDomainsComponent;
  let fixture: ComponentFixture<PopularScienceDomainsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopularScienceDomainsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopularScienceDomainsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
