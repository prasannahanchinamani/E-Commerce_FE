import { Component, ElementRef, HostListener, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/toast-service';
import { Address, AddressRequest, Buyerservice } from '../buyerservice';
import { IndianState, LocationService } from '../../core/location-service';

// Decorative icons, not official state emblems
const SYMBOLS: Record<string, string> = {
  'Andhra Pradesh': '🛕', 'Arunachal Pradesh': '🌄', 'Assam': '🦏', 'Bihar': '🌳',
  'Chhattisgarh': '🌾', 'Goa': '🏖️', 'Gujarat': '🦁', 'Haryana': '🚜',
  'Himachal Pradesh': '🏔️', 'Jharkhand': '⛏️', 'Karnataka': '🐘', 'Kerala': '🌴',
  'Madhya Pradesh': '🐅', 'Maharashtra': '🏰', 'Manipur': '🦌', 'Meghalaya': '🌧️',
  'Mizoram': '🎋', 'Nagaland': '🪶', 'Odisha': '🛞', 'Punjab': '🌻',
  'Rajasthan': '🐪', 'Sikkim': '🗻', 'Tamil Nadu': '🛕', 'Telangana': '🕌',
  'Tripura': '🏯', 'Uttar Pradesh': '🕌', 'Uttarakhand': '⛰️', 'West Bengal': '🐯',
  'Delhi': '🏛️', 'Puducherry': '⛵', 'Chandigarh': '🌹', 'Ladakh': '🏔️',
  'Jammu and Kashmir': '🍁', 'Lakshadweep': '🐠', 'Andaman and Nicobar Islands': '🐚',
};

const emptyForm = (): AddressRequest => ({
  fullName: '', phone: '', line1: '', line2: '',
  city: '', state: '', pincode: '', default: false,addressType: 'home',
});

@Component({
  imports: [FormsModule],
  selector: 'app-address',
  styleUrl: './addresses.scss',
  templateUrl: './addresses.html',
})
export class AddressComponent implements OnInit {
  private buyerAddressService = inject(Buyerservice);
  private location = inject(LocationService);
  private toast = inject(ToastService);
  private host = inject(ElementRef<HTMLElement>);

  readonly addresses = signal<Address[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');

  readonly states = signal<IndianState[]>([]);
  readonly cities = signal<string[]>([]);
  readonly citiesLoading = signal(false);
  readonly stateOpen = signal(false);
  readonly stateSearch = signal('');

  form = emptyForm();

  ngOnInit(): void {
    this.load();
    this.location.getStates().subscribe({
      next: list => this.states.set(list),
      error: () => this.error.set('Could not load the list of states. Please refresh.'),
    });
  }

  symbol(state: string): string {
    return SYMBOLS[state] ?? '📍';
  }

  filteredStates(): IndianState[] {
    const term = this.stateSearch().toLowerCase();
    return this.states().filter(s => s.name.toLowerCase().includes(term));
  }

  toggleStates(): void {
    this.stateSearch.set('');
    this.stateOpen.update(open => !open);
  }

  pickState(name: string): void {
    this.stateOpen.set(false);
    if (name === this.form.state) return;
    this.form.state = name;
    this.form.city = '';
    this.loadCities(name);
  }

  private loadCities(state: string): void {
    this.cities.set([]);
    if (!state) return;
    this.citiesLoading.set(true);
    this.location.getCities(state).subscribe({
      next: list => {
        if (this.form.state !== state) return; // user already changed state

        const unique = new Map<string, string>();
        for (const city of list) {
          const name = city.trim();
          // ignores differences in capitals and accents
          const key = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
          if (name && !unique.has(key)) unique.set(key, name);
        }

        this.cities.set([...unique.values()].sort((a, b) => a.localeCompare(b)));
        this.citiesLoading.set(false);
      },
      error: () => {
        if (this.form.state !== state) return;
        this.citiesLoading.set(false); 
      },
    });
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent): void {
    const el = this.host.nativeElement.querySelector('.state-field');
    if (el && !el.contains(e.target as Node)) this.stateOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    this.stateOpen.set(false);
  }

  load(): void {
    this.buyerAddressService.getAll().subscribe({
      next: list => this.addresses.set(list),
      error: err => this.error.set(this.message(err, 'Could not load your addresses.')),
    });
  }

  edit(address: Address): void {
    const { id, ...fields } = address;
    this.form = { ...emptyForm(), ...fields, line2: fields.line2 ?? '' };
    this.editingId.set(id);
    this.error.set('');
    this.loadCities(this.form.state);
  }

  reset(): void {
    this.form = emptyForm();
    this.editingId.set(null);
    this.cities.set([]);
    this.citiesLoading.set(false);
    this.error.set('');
  }

  private message(err: any, fallback: string): string {
    return `${err?.error?.message || fallback} (error ${err?.status})`;
  }

  submit(): void {
    if (this.busy()) return;

    const f = this.form;
    const req: AddressRequest = {
      fullName: f.fullName.trim(),
      phone: f.phone.trim(),
      line1: f.line1.trim(),
      line2: f.line2.trim(),
      city: f.city.trim(),
      state: f.state,
      pincode: f.pincode.trim(),
      default: f.default,
      addressType: f.addressType,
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
        this.load();
      },
      error: err => {
        this.error.set(this.message(err, 'Could not save the address.'));
        this.busy.set(false);
      },
    });
  }
  remove(address: Address): void {
  if (this.busy() || !confirm('Delete this address?')) return;

  this.busy.set(true);
  this.error.set('');

  this.buyerAddressService.remove(address.id).subscribe({
    next: () => {
      this.toast.ok('Address deleted.');
      if (this.editingId() === address.id) this.reset();
      this.busy.set(false);
      this.load();
    },
    error: err => {
      this.error.set(this.message(err, 'Could not delete the address.'));
      this.busy.set(false);
    },
  });
}
}