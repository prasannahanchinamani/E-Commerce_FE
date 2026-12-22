import { inject, Injectable, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Apiservice } from '../core/apiservice';

export interface AddressRequest {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  default: boolean;
  addressType: string;
}

export interface Address extends AddressRequest {
  id: number;
}

@Injectable({ providedIn: 'root' })
export class Buyerservice {
  private api = inject(Apiservice);

  private path = '/buyer/addresses';

  getAll(): Observable<Address[]> {
    return this.api.get<Address[]>(this.path);
  }

  create(req: AddressRequest): Observable<Address> {
    return this.api.post<Address>(this.path, req);
  }

  update(id: number, req: AddressRequest): Observable<Address> {
    return this.api.put<Address>(`${this.path}/${id}`, req);
  }
  remove(id: number) {
    return this.api.delete<string>(`/buyer/addresses/${id}`);
  }
}
