import { Component, computed, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../../models/producto.model';
import { ProductsService } from '../../../services/producto.service';
import { CarritoService } from '../../../services/carrito.service';
import { ProductCardComponent } from '../producto/producto.component';
import { CarritoComponent } from '../../carrito/carrito.component';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [ProductCardComponent, CarritoComponent, CurrencyPipe],
  templateUrl: './catalogo.component.html',
  styleUrls: ['./catalogo.component.css'],
})
export class CatalogoComponent {
  products = signal<Product[]>([]);
  inStockCount = computed(() => this.products().filter(p => p.inStock).length);
  query = signal('');
  loading = signal(true);
  errorMessage = signal<string | null>(null);

  cartCount = computed(() => this.carritoService.productos().length);
  cartTotal = computed(() => this.carritoService.total());

  filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.products();
    if (!q) return list;
    return list.filter(p => {
      const haystack = `${p.name} ${p.category} ${p.description}`.toLowerCase();
      return haystack.includes(q);
    });
  });

  constructor(
    private productsService: ProductsService,
    private carritoService: CarritoService
  ) {
    this.productsService.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.loading.set(false);
        this.errorMessage.set(null);
      },
      error: (err) => {
        console.error('Error cargando productos desde la API:', err);
        this.loading.set(false);
        this.errorMessage.set(
          'No se pudieron cargar los productos. Comprueba que el backend esté en marcha (puerto 3000) y que MySQL acepte la conexión.'
        );
      },
    });
  }

  agregar(producto: Product) {
    this.carritoService.agregar(producto);
  }

  onQueryChange(value: string) {
    this.query.set(value);
  }
}



