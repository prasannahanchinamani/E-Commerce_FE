import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { AuthService } from '../../core/auth.service';
import { Router, RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast-service';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private host = inject(ElementRef<HTMLElement>);

  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly roleOpen = signal(false);

  readonly roles = [
    { value: 'BUYER', label: 'Buyer' },
    { value: 'SELLER', label: 'Seller' },
  ];

  fullName = '';
  email = '';
  number: number | null = null;
  role = '';
  password = '';
  confirmPassword = '';

  get selectedRoleLabel(): string {
    return this.roles.find(r => r.value === this.role)?.label ?? '';
  }

  selectRole(value: string): void {
    this.role = value;
    this.roleOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent): void {
    const el = this.host.nativeElement.querySelector('.role-field');
    if (el && !el.contains(e.target as Node)) this.roleOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.roleOpen.set(false);
  }

  submit(): void {
    if (this.busy()) return;

    const fullName = this.fullName.trim();
    const email = this.email.trim();
    const number = this.number;

    if (!fullName || !email || number === null || !this.role || !this.password || !this.confirmPassword) {
      this.error.set('Please fill in all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.error.set('Please enter a valid email address.');
      return;
    }
    if (!Number.isInteger(number) || String(number).length !== 10) {
      this.error.set('Please enter a valid 10-digit phone number.');
      return;
    }
    if (this.password.length < 8) {
      this.error.set('Password must contain at least 8 characters.');
      return;
    }
    if (!/[A-Za-z]/.test(this.password) || !/\d/.test(this.password)) {
      this.error.set('Password must include at least one letter and one number.');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    this.auth
      .register({ fullName, email, number, role: this.role, password: this.password })
      .subscribe({
        next: () => {
          this.toast.ok('Registration successful. Please login.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          const body = err?.error;
          const msg =
            (typeof body?.data === 'string' && body.data) || body?.message ||
            'Please check your details and try again.';
          this.error.set(msg);
          this.busy.set(false);
        },
      });
  }
}