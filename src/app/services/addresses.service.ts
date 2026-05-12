import { Injectable, effect, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

export interface SavedAddress {
  id: string;
  label: string;
  buyerName: string;
  phone: string;
  street: string;
  noNumber: boolean;
  state: string;
  city: string;
  locality: string;
  neighborhood: string;
  zipCode: string;
  interior: string;
}

@Injectable({ providedIn: 'root' })
export class AddressesService {
  private auth = inject(AuthService);
  private addressesSignal = signal<SavedAddress[]>([]);

  addresses = this.addressesSignal.asReadonly();

  constructor() {
    effect(() => {
      const userId = this.auth.user()?.id ?? null;
      this.addressesSignal.set(this.loadAddresses(userId));
    });
  }

  add(address: Omit<SavedAddress, 'id'>): SavedAddress {
    const saved: SavedAddress = { ...address, id: this.createId() };
    const next = [saved, ...this.addressesSignal()];
    this.addressesSignal.set(next);
    this.persist(next);
    return saved;
  }

  remove(id: string): void {
    const next = this.addressesSignal().filter(a => a.id !== id);
    this.addressesSignal.set(next);
    this.persist(next);
  }

  buildLabel(address: Pick<SavedAddress, 'street' | 'city' | 'state'>): string {
    const parts = [address.street, address.city, address.state].filter(p => !!p && !!p.trim());
    return parts.join(', ');
  }

  private storageKey(userId: number | null = this.currentUserId()): string {
    return userId != null ? `savedAddresses.${userId}` : 'savedAddresses.guest';
  }

  private currentUserId(): number | null {
    return this.auth.user()?.id ?? null;
  }

  private loadAddresses(userId: number | null): SavedAddress[] {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(this.storageKey(userId));
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persist(addresses: SavedAddress[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.storageKey(), JSON.stringify(addresses));
    } catch {
      // ignore storage errors (quota, private mode, etc.)
    }
  }

  private createId(): string {
    return `addr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}
