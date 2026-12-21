import { HttpClient } from "@angular/common/http";
import { inject, Injectable, signal } from "@angular/core";
import { Router } from "@angular/router";
import { map, Observable, tap } from "rxjs";
import { ApiResponse, LoginResponse, Role, ROLE_HOME } from "./model";
import { API } from "./apiservice";


const KEY = 'cd.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private restore(): LoginResponse | null {
        try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
    }
    private session = signal<LoginResponse | null>(this.restore());
    private save(s: LoginResponse | null) {
        this.session.set(s);
        try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch { /* ignore */ }
    }
    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<ApiResponse<LoginResponse>>(`${API}/auth/login`, { email, password }).pipe(
            map(r => r.data), tap(s => this.save(s)));
    }
    homeFor(role: Role | null) { return role ? ROLE_HOME[role] : '/'; }

    
  register(body: { fullName: string; email: string; number: number;  role: string; password: string }) {
    return this.http.post<ApiResponse<unknown>>(`${API}/auth/register`, body).pipe(map(r => r.data));
  }

}