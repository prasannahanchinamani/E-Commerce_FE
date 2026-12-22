import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/toast-service';
import { Address, AddressRequest, Buyerservice } from '../buyerservice';

const emptyForm = (): AddressRequest => ({
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  default: false,
});

@Component({
  imports: [FormsModule],
  selector: 'app-address',
  styleUrls: ['./addresses.scss'],
  templateUrl: './addresses.html',
})
export class AddressComponent implements OnInit {
  private buyerAddressService = inject(Buyerservice);
  private toast = inject(ToastService);

  readonly addresses = signal<Address[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');

  form = emptyForm();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.buyerAddressService.getAll().subscribe({
      next: list => this.addresses.set(list),
      error: () => this.error.set('Could not load your addresses.'),
    });
  }

  edit(address: Address): void {
    const { id, ...fields } = address;
    this.form = { ...emptyForm(), ...fields, line2: fields.line2 ?? '' };
    this.editingId.set(id);
    this.error.set('');
  }

  reset(): void {
    this.form = emptyForm();
    this.editingId.set(null);
    this.error.set('');
  }

  submit(): void {
    if (this.busy()) return;

    const req: AddressRequest = {
      fullName: this.form.fullName.trim(),
      phone: this.form.phone.trim(),
      line1: this.form.line1.trim(),
      line2: this.form.line2.trim(),
      city: this.form.city.trim(),
      state: this.form.state.trim(),
      pincode: this.form.pincode.trim(),
      default: this.form.default,
    };

    if (!req.fullName || !req.phone || !req.line1 || !req.city || !req.state || !req.pincode) {
      this.error.set('Please fill in all required fields.');
      return;
    }
    if (!/^\d{10}$/.test(req.phone)) {
      this.error.set('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!/^[1-9]\d{5}$/.test(req.pincode)) {
      this.error.set('Please enter a valid 6-digit pincode.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    const id = this.editingId();
    const call = id === null
      ? this.buyerAddressService.create(req)
      : this.buyerAddressService.update(id, req);

    call.subscribe({
      next: () => {
        this.toast.ok(id === null ? 'Address added.' : 'Address updated.');
        this.reset();
        this.busy.set(false);
        this.load(); // the default flag may have changed on other addresses
      },
      error: err => {
        const body = err?.error;
        this.error.set(
          (typeof body?.data === 'string' && body.data) || body?.message ||
          'Could not save the address.'
        );
        this.busy.set(false);
      },
    });
  }
}