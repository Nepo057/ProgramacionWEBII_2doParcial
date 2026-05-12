import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CatalogSearchService {
  private readonly storageKey = 'catalog-search-history';
  private querySignal = signal('');
  private recentSearchesSignal = signal<string[]>(this.loadSearches());

  query = this.querySignal.asReadonly();
  recentSearches = this.recentSearchesSignal.asReadonly();

  setQuery(value: string) {
    this.querySignal.set(value);
  }

  saveSearch(value = this.querySignal()) {
    const search = value.trim();
    if (!search) return;

    const next = [
      search,
      ...this.recentSearchesSignal().filter(item => item.toLowerCase() !== search.toLowerCase()),
    ].slice(0, 6);

    this.recentSearchesSignal.set(next);
    this.saveSearches(next);
  }

  clearSearches() {
    this.recentSearchesSignal.set([]);

    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }

  private loadSearches(): string[] {
    if (typeof localStorage === 'undefined') return [];

    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private saveSearches(searches: string[]) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(this.storageKey, JSON.stringify(searches));
  }
}
