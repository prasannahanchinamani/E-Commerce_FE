import { Injectable, Service, signal } from '@angular/core';

export interface Toast {
     id: number; 
     text: string; 
     kind: 'ok' | 'err';
     }

@Injectable({ providedIn: 'root' })
export class ToastService {
      toasts = signal<Toast[]>([]);
          private n = 0;
    ok(text: string) { this.push(text, 'ok'); }
    err(text: string) { this.push(text, 'err'); }


    private push(text: string, kind: 'ok' | 'err') {
    const id = ++this.n;
    this.toasts.update(t => [...t, { id, text, kind }]);
    setTimeout(() => this.toasts.update(t => t.filter(x => x.id !== id)), 5000);
  }
}
