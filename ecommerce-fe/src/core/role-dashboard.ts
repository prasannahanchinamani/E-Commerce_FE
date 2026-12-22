import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-role-dashboard',
  template: `
    <main>
      <h1>{{ role }} dashboard</h1>
      <p>Your {{ role }} workspace is ready. Dashboard features are coming soon.</p>
    </main>
  `,
})
export class RoleDashboard {
  readonly role = inject(ActivatedRoute).snapshot.data['role'] as string;
}
