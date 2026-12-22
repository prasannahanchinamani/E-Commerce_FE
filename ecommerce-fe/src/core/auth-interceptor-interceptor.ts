import { HttpInterceptorFn } from '@angular/common/http';
import { API } from './apiservice';

const KEY = 'cd.session';

export const authInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith(API) || req.url.startsWith(`${API}/auth/`)) {
    return next(req);
  }
  let token: string | undefined;
  try {
    token = JSON.parse(localStorage.getItem(KEY) ?? 'null')?.accessToken;
  } catch {
    token = undefined;
  }

  if (!token) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
