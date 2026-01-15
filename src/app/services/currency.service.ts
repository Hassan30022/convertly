import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ExchangeRateResponse, CurrencyRate, ConversionResult } from '../models/currency.model';

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {
  private readonly API_BASE_URL = 'https://open.er-api.com/v6/latest';
  private readonly STORAGE_KEY_FROM = 'convertly_from_currency';
  private readonly STORAGE_KEY_TO = 'convertly_to_currency';

  private lastUpdateSubject = new BehaviorSubject<string>('');
  public lastUpdate$ = this.lastUpdateSubject.asObservable();

  constructor(private http: HttpClient) {}

  getExchangeRates(baseCurrency: string): Observable<ExchangeRateResponse> {
    return this.http.get<ExchangeRateResponse>(`${this.API_BASE_URL}/${baseCurrency}`).pipe(
      tap(response => {
        if (response.time_last_update_utc) {
          this.lastUpdateSubject.next(response.time_last_update_utc);
        }
      })
    );
  }

  getRatesArray(baseCurrency: string): Observable<CurrencyRate[]> {
    return this.getExchangeRates(baseCurrency).pipe(
      map(response => {
        return Object.entries(response.rates).map(([code, rate]) => ({
          code,
          rate
        }));
      })
    );
  }

  convert(amount: number, fromCurrency: string, toCurrency: string, rates: { [key: string]: number }): ConversionResult {
    const fromRate = rates[fromCurrency] || 1;
    const toRate = rates[toCurrency] || 1;
    const rate = toRate / fromRate;
    const convertedAmount = amount * rate;

    return {
      fromCurrency,
      toCurrency,
      amount,
      convertedAmount,
      rate
    };
  }

  saveFromCurrency(currency: string): void {
    localStorage.setItem(this.STORAGE_KEY_FROM, currency);
  }

  saveToCurrency(currency: string): void {
    localStorage.setItem(this.STORAGE_KEY_TO, currency);
  }

  getSavedFromCurrency(): string | null {
    return localStorage.getItem(this.STORAGE_KEY_FROM);
  }

  getSavedToCurrency(): string | null {
    return localStorage.getItem(this.STORAGE_KEY_TO);
  }
}
