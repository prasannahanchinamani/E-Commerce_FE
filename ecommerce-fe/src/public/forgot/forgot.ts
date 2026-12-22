import { Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { API } from '../../core/apiservice';


@Component({
  selector: 'app-forgot',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgot.html',
  styleUrl: './forgot.scss',
})
export class Forgot {
  private http = inject(HttpClient);

  flags = Array.from({ length: 12 }, (_, i) => i);
  email = '';
  msg = signal('');
  error = signal('');
  busy = signal(false);

  private jokes = [
    'Your password is not lost... it’s just enjoying a vacation without you! 🏖️😂',
    'Forgot your password AGAIN? Your memory needs a password reset too! 🤣🧠',
    'You created a password so strong that even YOU can’t remember it! 🔐🤦‍♂️',
    'Your password is playing hide and seek... and guess what? It’s winning! 🙈😂',
    'Don’t blame the keyboard... even it remembers what you typed! ⌨️😜',
    'Breaking news! User forgot password for the 100th time! 📰🤣🤦‍♀️'
  ];
  joke = signal(this.jokes[Math.floor(Math.random() * this.jokes.length)]);

  constructor() {
    // Show a new joke every 6 seconds, and stop when leaving the page.
    const timer = setInterval(() => this.nextJoke(), 8000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  private nextJoke() {
    const others = this.jokes.filter(j => j !== this.joke());
    this.joke.set(others[Math.floor(Math.random() * others.length)]);
  }

  submit() {
    if (!this.email || this.busy()) return;
    this.busy.set(true);
    this.msg.set('');
    this.error.set('');
    this.http.post(API + '/auth/forgot-password', { email: this.email })
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => this.msg.set('If the email exists, a reset link has been sent.'),
        error: (err) => {
          const body = err?.error;
          const message = body?.message || 'An error occurred. Please try again.';
          this.error.set(message);
          this.busy.set(false);
        }
      });
  }
}