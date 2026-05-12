import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarritoService, OrderReceipt } from '../../services/carrito.service';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './compras.component.html',
  styleUrl: './compras.component.css',
})
export class ComprasComponent {
  private carritoService = inject(CarritoService);

  compras = this.carritoService.orderHistory;

  private expanded = signal<Set<string>>(new Set());

  subtotal(order: OrderReceipt): number {
    return order.subtotal || order.total / 1.16;
  }

  iva(order: OrderReceipt): number {
    return order.iva || order.total - this.subtotal(order);
  }

  descargar(order: OrderReceipt) {
    this.carritoService.descargarReciboXml(order);
  }

  isExpanded(orderId: string): boolean {
    return this.expanded().has(orderId);
  }

  toggleDescriptions(orderId: string) {
    this.expanded.update(set => {
      const next = new Set(set);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  }
}
