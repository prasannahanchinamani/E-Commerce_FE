import { inject, Injectable, Service } from '@angular/core';
import { environment } from '../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from './model';
import { map, Observable } from 'rxjs';

 export const API = environment.apiUrl + '/api/v1';
@Injectable({ providedIn: 'root' })
export class Apiservice {
private http = inject(HttpClient);
 post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.post<ApiResponse<T>>(API + path, body).pipe(map(r => r?.data));
  }
}
