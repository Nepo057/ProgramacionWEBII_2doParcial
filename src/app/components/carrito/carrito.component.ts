import { Component, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartItem, CarritoService } from '../../services/carrito.service';
import { Signal } from '@angular/core';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CurrencyPipe, RouterLink], // NO es CommonModule
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css'],
})
export class CarritoComponent {
  carrito: Signal<CartItem[]>;
  total = computed(() => this.carritoService.total());
  count = computed(() => this.carrito().reduce((acc, producto) => acc + (producto.quantity || 1), 0));
  canCheckout = computed(() => this.count() > 0);

  constructor(private carritoService: CarritoService) {
    this.carrito = this.carritoService.productos;
  }

  quitar(id: number) {
    this.carritoService.quitar(id);
  }

  quitarEnIndice(index: number) {
    this.carritoService.quitarEnIndice(index);
  }

  actualizarCantidad(id: number, value: string) {
    this.carritoService.actualizarCantidad(id, Number(value));
  }

  incrementar(id: number) {
    this.carritoService.incrementar(id);
  }

  decrementar(id: number) {
    this.carritoService.decrementar(id);
  }

  vaciar() {
    this.carritoService.vaciar();
  }

  prepararCheckout() {
    this.carritoService.prepararCheckoutDesdeCarrito();
  }

  finalizarCompra() {
    this.carritoService.descargarReciboXml();
  }

  maxForLine(id: number): number {
    return this.carritoService.maxQuantityForLine(id);
  }
}
