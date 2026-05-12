<<<<<<< HEAD
import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { CarritoService } from './services/carrito.service';
import { CatalogSearchService } from './services/catalog-search.service';
import { AuthService } from './services/auth.service';
=======
import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';


>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})

export class App{
  protected readonly title = signal("mi-proyecto");
<<<<<<< HEAD
  private readonly carritoService = inject(CarritoService);
  private readonly catalogSearchService = inject(CatalogSearchService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  /** Oculta navbar y búsqueda en pantallas de login / registro */
  showMainShell = signal(true);

  cartCount = computed(() => this.carritoService.totalItems());
  cartMessage = this.carritoService.cartMessage;
  query = this.catalogSearchService.query;
  recentSearches = this.catalogSearchService.recentSearches;

  isAuthenticated = this.authService.isAuthenticated;
  displayName = this.authService.displayName;
  userMenuOpen = signal(false);

  onSearch(value: string) {
    this.catalogSearchService.setQuery(value);
  }

  submitSearch() {
    this.catalogSearchService.saveSearch();
    this.router.navigateByUrl('/');
  }

  blurSearch() {
    this.catalogSearchService.saveSearch();
  }

  useRecentSearch(value: string) {
    this.catalogSearchService.setQuery(value);
    this.catalogSearchService.saveSearch(value);
    this.router.navigateByUrl('/');
  }

  toggleUserMenu() {
    this.userMenuOpen.update(v => !v);
  }

  closeUserMenu() {
    this.userMenuOpen.set(false);
  }

  logout() {
    this.authService.logout();
    this.userMenuOpen.set(false);
    this.router.navigateByUrl('/login');
  }

  userInitial = computed(() => {
    const name = this.displayName();
    return name ? name.charAt(0).toUpperCase() : '?';
  });

  constructor() {
    const updateShell = () => {
      const path = this.router.url.split('?')[0];
      this.showMainShell.set(
        path !== '/login' && path !== '/register' && path !== '/verificar-correo'
      );
    };
    updateShell();
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(updateShell);
  }
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
}


