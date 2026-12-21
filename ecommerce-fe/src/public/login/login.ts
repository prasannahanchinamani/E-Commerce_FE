import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  readonly flags = Array.from({ length: 18 }, (_, index) => index);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  email = '';
  password = '';
  remember = false;
  readonly show = signal(false);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  submit(): void {
    this.busy.set(true); this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next:(s)=>{
        const back = this.route.snapshot.queryParams['returnUrl'];
        this.router.navigateByUrl(back || this.auth.homeFor(s.user.role));
      },
      error: (err) => {
        this.error.set(err?.error?.message ?? 'Login failed,check your credentials');
        this.busy.set(false);
      }
    });
  }
}
