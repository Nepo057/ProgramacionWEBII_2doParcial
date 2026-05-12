import { Component, computed, inject, signal } from '@angular/core';
import { Product } from '../../../models/producto.model';
import { ProductsService } from '../../../services/producto.service';
import { CarritoService } from '../../../services/carrito.service';
import { ProductCardComponent } from '../producto/producto.component';
import { Router } from '@angular/router';
import { CatalogSearchService } from '../../../services/catalog-search.service';
import { AuthService } from '../../../services/auth.service';
import { carBrandModels, carBrands as availableCarBrands } from '../../../data/car-models';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [ProductCardComponent],
  templateUrl: './catalogo.component.html',
  styleUrls: ['./catalogo.component.css'],
})
export class CatalogoComponent {
  private catalogSearchService = inject(CatalogSearchService);
  private authService = inject(AuthService);
  brands = ['Bosch', 'Brembo', 'KYB', 'NGK', 'ACDelco', 'Denso', 'Mann-Filter', 'Monroe', 'Gates', 'Philips'];
  carBrands = availableCarBrands;
  components = ['Frenos', 'Motor', 'Suspensión', 'Filtros', 'Luces', 'Batería', 'Aceites', 'Llantas', 'Transmisión', 'Eléctrico', 'Dirección', 'Escape'];

  products = signal<Product[]>([]);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  query = this.catalogSearchService.query;
  selectedBrand = signal('');
  selectedCarBrand = signal('');
  selectedComponent = signal('');
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);

  filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    const brand = this.selectedBrand();
    const carBrand = this.selectedCarBrand();
    const component = this.selectedComponent();
    const min = this.minPrice();
    const max = this.maxPrice();

    const carBrandKeywords = carBrand
      ? [carBrand, ...(carBrandModels[carBrand] ?? [])].map(s => s.toLowerCase())
      : [];

    return this.products().filter(p => {
      const haystack = `${p.name} ${p.category} ${p.description}`.toLowerCase();
      const matchesSearch = !q || haystack.includes(q);
      const matchesBrand = !brand || haystack.includes(brand.toLowerCase());
      const matchesCarBrand = !carBrand || carBrandKeywords.some(k => haystack.includes(k));
      const matchesComponent = !component || haystack.includes(component.toLowerCase());
      const matchesMin = min === null || p.price >= min;
      const matchesMax = max === null || p.price <= max;

      return matchesSearch && matchesBrand && matchesCarBrand && matchesComponent && matchesMin && matchesMax;
    });
  });

  constructor(
    private productsService: ProductsService,
    private carritoService: CarritoService,
    private router: Router
  ) {
    this.productsService.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.carritoService.syncProductMetadata(data);
        this.loading.set(false);
        this.errorMessage.set(null);
      },
      error: (err) => {
        console.error('Error cargando productos desde la API:', err);
        this.loading.set(false);
        this.errorMessage.set(
          'No pudimos mostrar los productos por ahora. Intenta de nuevo en unos minutos.'
        );
      },
    });
  }

  agregar(producto: Product) {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { redirect: '/' } });
      return;
    }
    this.carritoService.agregar(producto);
  }

  comprarAhora(producto: Product) {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], { queryParams: { redirect: '/checkout' } });
      return;
    }
    this.carritoService.comprarAhora(producto);
    this.router.navigate(['/checkout']);
  }

  onQueryChange(value: string) {
    this.catalogSearchService.setQuery(value);
  }

  setBrand(value: string) {
    this.selectedBrand.set(value);
  }

  setCarBrand(value: string) {
    this.selectedCarBrand.set(value);
  }

  setComponent(value: string) {
    this.selectedComponent.set(value);
  }

  setMinPrice(value: string) {
    const parsed = Number(value);
    this.minPrice.set(value === '' || Number.isNaN(parsed) ? null : parsed);
  }

  setMaxPrice(value: string) {
    const parsed = Number(value);
    this.maxPrice.set(value === '' || Number.isNaN(parsed) ? null : parsed);
  }

  clearFilters() {
    this.selectedBrand.set('');
    this.selectedCarBrand.set('');
    this.selectedComponent.set('');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.onQueryChange('');
  }
}



