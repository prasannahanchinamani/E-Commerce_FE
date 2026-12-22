import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

export interface IndianState {
  name: string;
  state_code: string;
}

// Free third-party API, no key needed: https://countriesnow.space
const URL = 'https://countriesnow.space/api/v0.1/countries';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private http = inject(HttpClient);

  getStates(): Observable<IndianState[]> {
    return this.http
      .post<{ data: { states: IndianState[] } }>(`${URL}/states`, { country: 'India' })
      .pipe(map(r => r.data.states));
  }

  getCities(state: string): Observable<string[]> {
    return this.http
      .post<{ data: string[] }>(`${URL}/state/cities`, { country: 'India', state })
      .pipe(map(r => r.data));
  }
}