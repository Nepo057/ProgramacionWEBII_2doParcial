import { Injectable, signal } from '@angular/core';
import { Product } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class CarritoService {
  // Lista reactiva del carrito
  private productosSignal = signal<Product[]>([]);

  // Exponer como readonly
  productos = this.productosSignal.asReadonly();

  agregar(producto: Product) {
    this.productosSignal.update(lista => [...lista, producto]);
  }

  quitar(id: number) {
    this.productosSignal.update(lista => lista.filter(p => p.id !== id));
  }

  vaciar() {
    this.productosSignal.set([]);
  }

  total(): number {
    return this.productosSignal().reduce((acc, p) => acc + p.price, 0);
  }

  descargarReciboXml(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const items = this.productosSignal();
    const total = this.total();
    const now = new Date();
    const iso = now.toISOString();

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<recibo>',
      `  <fecha>${this.escapeXml(iso)}</fecha>`,
      `  <total moneda="MXN">${total}</total>`,
      `  <items cantidad="${items.length}">`,
      ...items.map((p) =>
        [
          '    <item>',
          `      <id>${p.id}</id>`,
          `      <nombre>${this.escapeXml(p.name)}</nombre>`,
          `      <categoria>${this.escapeXml(p.category)}</categoria>`,
          `      <precio moneda="MXN">${p.price}</precio>`,
          '    </item>',
        ].join('\n')
      ),
      '  </items>',
      '</recibo>',
      '',
    ].join('\n');

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const stamp = iso.replaceAll(':', '-');
    const filename = `recibo-${stamp}.xml`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  }

  private escapeXml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;');
  }
}
