import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { CurrencyRate } from '../../models/currency.model';

@Component({
  selector: 'app-rates-table',
  templateUrl: './rates-table.component.html',
  styleUrls: ['./rates-table.component.scss'],
  standalone: false
})
export class RatesTableComponent implements OnChanges {
  @Input() rates: CurrencyRate[] = [];
  @Input() baseCurrency: string = '';

  displayedColumns: string[] = ['code', 'rate'];
  dataSource: MatTableDataSource<CurrencyRate>;

  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    this.dataSource = new MatTableDataSource(this.rates);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rates'] && this.rates) {
      this.dataSource.data = this.rates;
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}
