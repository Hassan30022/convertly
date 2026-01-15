import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { CurrencyService } from '../../services/currency.service';
import { CurrencyRate, ConversionResult } from '../../models/currency.model';

@Component({
  selector: 'app-converter',
  templateUrl: './converter.component.html',
  styleUrls: ['./converter.component.scss'],
  standalone: false
})
export class ConverterComponent implements OnInit, OnDestroy {
  converterForm: FormGroup;
  currencies: string[] = [];
  rates: { [key: string]: number } = {};
  ratesArray: CurrencyRate[] = [];
  conversionResult: ConversionResult | null = null;
  loading = false;
  lastUpdate = '';

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private currencyService: CurrencyService,
    private cdr: ChangeDetectorRef
  ) {
    this.converterForm = this.fb.group({
      amount: [100, [Validators.required, Validators.min(0)]],
      fromCurrency: ['USD', Validators.required],
      toCurrency: ['EUR', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadSavedCurrencies();
    this.loadInitialRates();
    // this.setupFormListeners();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadSavedCurrencies(): void {
    const savedFrom = this.currencyService.getSavedFromCurrency();
    const savedTo = this.currencyService.getSavedToCurrency();

    if (savedFrom) {
      this.converterForm.patchValue({ fromCurrency: savedFrom });
    }
    if (savedTo) {
      this.converterForm.patchValue({ toCurrency: savedTo });
    }
  }

  loadInitialRates(): void {
    const fromCurrency = this.converterForm.value.fromCurrency;
    this.loadRates(fromCurrency);
  }

  onFormValueChange() {
    this.performConversion();
  }
loadRates(baseCurrency: string): void {
  this.loading = true;

  this.currencyService.getExchangeRates(baseCurrency)
    .pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        this.rates = response.rates;
        this.currencies = Object.keys(response.rates).sort();
        this.ratesArray = Object.entries(response.rates).map(([code, rate]) => ({
          code,
          rate
        }));

        this.performConversion();
      },
      error: (error) => {
        console.error('Error loading rates:', error);
      }
    });
}

  performConversion(): void {
    if (this.converterForm.valid && Object.keys(this.rates).length > 0) {
      const { amount, fromCurrency, toCurrency } = this.converterForm.value;
      this.conversionResult = this.currencyService.convert(
        amount,
        fromCurrency,
        toCurrency,
        this.rates
      );
    }
  }

swapCurrencies(): void {
  const { fromCurrency, toCurrency } = this.converterForm.value;

  this.converterForm.patchValue({
    fromCurrency: toCurrency,
    toCurrency: fromCurrency
  });

  // Load rates for the NEW base currency
  this.loadRates(toCurrency);
}

}
