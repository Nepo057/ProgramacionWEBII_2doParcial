<<<<<<< HEAD
import { Injectable, effect, inject, signal } from '@angular/core';
import { Product } from '../models/producto.model';
import { AuthService } from './auth.service';

export interface CartItem extends Product {
  quantity: number;
}

export interface CheckoutDetails {
  buyerName: string;
  address: string;
  deliveryMethod: string;
  paymentMethod: string;
}

export interface OrderReceipt extends CheckoutDetails {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  iva: number;
  total: number;
}

type CheckoutSource = 'cart' | 'buy-now' | null;

@Injectable({ providedIn: 'root' })
export class CarritoService {
  readonly maxItems = 100;
  private readonly ivaRate = 0.16;

  private auth = inject(AuthService);

  // Lista reactiva del carrito
  private productosSignal = signal<CartItem[]>([]);
  private checkoutItemsSignal = signal<CartItem[]>([]);
  private checkoutSourceSignal = signal<CheckoutSource>(null);
  private lastOrderSignal = signal<OrderReceipt | null>(null);
  private orderHistorySignal = signal<OrderReceipt[]>([]);
  private cartMessageSignal = signal('');

  // Exponer como readonly
  productos = this.productosSignal.asReadonly();
  checkoutItems = this.checkoutItemsSignal.asReadonly();
  lastOrder = this.lastOrderSignal.asReadonly();
  orderHistory = this.orderHistorySignal.asReadonly();
  cartMessage = this.cartMessageSignal.asReadonly();

  constructor() {
    // Cuando cambia el usuario activo, recargamos carrito + historial desde su namespace
    effect(() => {
      const userId = this.auth.user()?.id ?? null;
      this.productosSignal.set(this.loadCart(userId));
      this.orderHistorySignal.set(this.loadOrderHistory(userId));
      this.checkoutItemsSignal.set([]);
      this.checkoutSourceSignal.set(null);
      this.lastOrderSignal.set(null);
    });
  }

  private cartKey(userId: number | null = this.currentUserId()): string {
    return userId != null ? `cart.${userId}` : 'cart.guest';
  }

  private historyKey(userId: number | null = this.currentUserId()): string {
    return userId != null ? `purchase-history.${userId}` : 'purchase-history.guest';
  }

  private currentUserId(): number | null {
    return this.auth.user()?.id ?? null;
  }

  private loadCart(userId: number | null): CartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(this.cartKey(userId));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistCart(items: CartItem[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(this.cartKey(), JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  agregar(producto: Product) {
    if (!producto.inStock || this.stockLimit(producto) <= 0) {
      this.notify('Este producto no tiene stock disponible.');
      return;
    }

    const prev = this.productosSignal();
    const prevQty = prev.find(i => i.id === producto.id)?.quantity ?? 0;
    const next = this.upsertItem(prev, producto, 1);
    const nextQty = next.find(i => i.id === producto.id)?.quantity ?? 0;

    if (nextQty === prevQty) {
      const cap = this.stockLimit(producto);
      if (prevQty >= cap) {
        this.notify(`Solo hay ${cap} unidad(es) disponible(s) en almacén.`);
      } else {
        this.notify(`El carrito admite hasta ${this.maxItems} productos.`);
      }
      return;
    }

    this.productosSignal.set(next);
    this.persistCart(next);
    this.notify('Producto agregado al carrito.');
  }

  comprarAhora(producto: Product) {
    if (!producto.inStock || this.stockLimit(producto) <= 0) {
      return;
    }
    this.checkoutItemsSignal.set([{ ...producto, quantity: 1 }]);
    this.checkoutSourceSignal.set('buy-now');
  }

  /**
   * Actualiza precio/stock del carrito desde el catálogo y ajusta cantidades al límite real.
   */
  syncProductMetadata(catalog: Product[]) {
    const byId = new Map(catalog.map(p => [p.id, p]));
    this.productosSignal.update(items => {
      const next = items
        .map(item => {
          const fresh = byId.get(item.id);
          if (!fresh) return item;
          const cap = this.stockLimit(fresh);
          const q = Math.min(item.quantity || 1, cap);
          return { ...item, ...fresh, quantity: q };
        })
        .filter(item => this.stockLimit(item) > 0 && (item.quantity || 1) > 0);
      return next;
    });
    this.persistCart(this.productosSignal());
  }

  /** Máximo de unidades permitido para una línea (stock y tope del carrito). */
  maxQuantityForLine(productId: number): number {
    const item = this.productosSignal().find(p => p.id === productId);
    if (!item) return 1;
    const stockCap = this.stockLimit(item);
    const otherItemsCount = this.productosSignal()
      .filter(i => i.id !== productId)
      .reduce((acc, i) => acc + (i.quantity || 1), 0);
    return Math.max(1, Math.min(stockCap, this.maxItems - otherItemsCount));
  }

  prepararCheckoutDesdeCarrito() {
    this.checkoutItemsSignal.set(this.productosSignal().map(item => ({ ...item })));
    this.checkoutSourceSignal.set('cart');
=======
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
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  }

  quitar(id: number) {
    this.productosSignal.update(lista => lista.filter(p => p.id !== id));
<<<<<<< HEAD
    this.persistCart(this.productosSignal());
  }

  quitarEnIndice(index: number) {
    this.productosSignal.update(lista => lista.filter((_, i) => i !== index));
    this.persistCart(this.productosSignal());
  }

  actualizarCantidad(id: number, quantity: number) {
    const item = this.productosSignal().find(i => i.id === id);
    if (!item) return;

    const requestedQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
    const stockCap = this.stockLimit(item);
    const otherItemsCount = this.productosSignal()
      .filter(i => i.id !== id)
      .reduce((acc, i) => acc + (i.quantity || 1), 0);
    const normalizedQuantity = Math.min(
      requestedQuantity,
      stockCap,
      this.maxItems - otherItemsCount
    );

    if (requestedQuantity > normalizedQuantity) {
      if (requestedQuantity > stockCap) {
        this.notify(`Solo hay ${stockCap} unidad(es) disponible(s) en almacén.`);
      } else {
        this.notify(`El carrito admite hasta ${this.maxItems} productos.`);
      }
    }

    this.productosSignal.update(lista =>
      lista.map(p => (p.id === id ? { ...p, quantity: normalizedQuantity } : p))
    );
    this.persistCart(this.productosSignal());

    if (this.checkoutSourceSignal() === 'cart') {
      this.prepararCheckoutDesdeCarrito();
    }
  }

  incrementar(id: number) {
    const item = this.productosSignal().find(producto => producto.id === id);
    this.actualizarCantidad(id, (item?.quantity || 1) + 1);
  }

  decrementar(id: number) {
    const item = this.productosSignal().find(producto => producto.id === id);
    this.actualizarCantidad(id, Math.max(1, (item?.quantity || 1) - 1));
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  }

  vaciar() {
    this.productosSignal.set([]);
<<<<<<< HEAD
    this.persistCart([]);
  }

  totalItems(): number {
    return this.productosSignal().reduce((acc, p) => acc + (p.quantity || 1), 0);
  }

  total(): number {
    return this.productosSignal().reduce((acc, p) => acc + p.price * (p.quantity || 1), 0);
  }

  checkoutTotal(): number {
    return this.getActiveCheckoutItems().reduce((acc, p) => acc + p.price * (p.quantity || 1), 0);
  }

  registrarCompra(details: CheckoutDetails): OrderReceipt | null {
    if (this.getActiveCheckoutItems().length === 0) return null;

    const receipt = this.buildReceipt(details);
    this.lastOrderSignal.set(receipt);
    this.saveOrder(receipt);

    if (this.checkoutSourceSignal() === 'cart') {
      this.vaciar();
    }

    this.checkoutItemsSignal.set([]);
    this.checkoutSourceSignal.set(null);

    return receipt;
  }

  buildReceiptXml(receipt?: OrderReceipt): string | null {
    const order = receipt ?? this.buildReceipt({
      buyerName: 'Cliente',
      address: 'No especificada',
      deliveryMethod: 'Entrega estandar',
      paymentMethod: 'No especificado',
    });

    if (order.items.length === 0) return null;

    const total = order.total || order.items.reduce((acc, p) => acc + p.price * (p.quantity || 1), 0);
    const subtotal = order.subtotal || total / (1 + this.ivaRate);
    const iva = order.iva || total - subtotal;

    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<recibo>',
      `  <folio>${this.escapeXml(order.id)}</folio>`,
      `  <fecha>${this.escapeXml(order.createdAt)}</fecha>`,
      `  <cliente>${this.escapeXml(order.buyerName)}</cliente>`,
      `  <direccion>${this.escapeXml(order.address)}</direccion>`,
      `  <entrega>${this.escapeXml(order.deliveryMethod)}</entrega>`,
      `  <pago>${this.escapeXml(order.paymentMethod)}</pago>`,
      `  <subtotal moneda="MXN">${subtotal.toFixed(2)}</subtotal>`,
      `  <iva porcentaje="${this.ivaRate * 100}" moneda="MXN">${iva.toFixed(2)}</iva>`,
      `  <total moneda="MXN">${total.toFixed(2)}</total>`,
      `  <items cantidad="${order.items.reduce((acc, p) => acc + (p.quantity || 1), 0)}">`,
      ...order.items.map((p) =>
=======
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
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
        [
          '    <item>',
          `      <id>${p.id}</id>`,
          `      <nombre>${this.escapeXml(p.name)}</nombre>`,
          `      <categoria>${this.escapeXml(p.category)}</categoria>`,
<<<<<<< HEAD
          `      <descripcion>${this.escapeXml(p.description)}</descripcion>`,
          `      <cantidad>${p.quantity || 1}</cantidad>`,
          `      <precioUnitario moneda="MXN">${p.price.toFixed(2)}</precioUnitario>`,
          `      <importe moneda="MXN">${(p.price * (p.quantity || 1)).toFixed(2)}</importe>`,
=======
          `      <precio moneda="MXN">${p.price}</precio>`,
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
          '    </item>',
        ].join('\n')
      ),
      '  </items>',
      '</recibo>',
      '',
    ].join('\n');
<<<<<<< HEAD
  }

  descargarReciboXml(receipt?: OrderReceipt): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const xml = this.buildReceiptXml(receipt);
    if (!xml) return;

    const order = receipt ?? this.lastOrderSignal();
    if (!order) return;
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

<<<<<<< HEAD
    const stamp = order.createdAt.replaceAll(':', '-');
    const filename = `recibo-${order.id}-${stamp}.xml`;
=======
    const stamp = iso.replaceAll(':', '-');
    const filename = `recibo-${stamp}.xml`;
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06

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
<<<<<<< HEAD

  private buildReceipt(details: CheckoutDetails): OrderReceipt {
    const now = new Date();
    const total = this.checkoutTotal();
    const subtotal = total / (1 + this.ivaRate);
    const iva = total - subtotal;

    return {
      id: this.createOrderId(now),
      createdAt: now.toISOString(),
      items: this.getActiveCheckoutItems().map(item => ({ ...item })),
      subtotal,
      iva,
      total,
      ...details,
    };
  }

  private saveOrder(order: OrderReceipt) {
    const next = [order, ...this.orderHistorySignal()].slice(0, 20);
    this.orderHistorySignal.set(next);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.historyKey(), JSON.stringify(next));
    }
  }

  private loadOrderHistory(userId: number | null): OrderReceipt[] {
    if (typeof localStorage === 'undefined') return [];

    try {
      const saved = localStorage.getItem(this.historyKey(userId));
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private getActiveCheckoutItems(): CartItem[] {
    return this.checkoutItemsSignal().length > 0 ? this.checkoutItemsSignal() : this.productosSignal();
  }

  private stockLimit(p: Pick<Product, 'stock'>): number {
    const n = Number(p.stock);
    if (!Number.isFinite(n) || n < 0) {
      return this.maxItems;
    }
    return Math.floor(n);
  }

  private upsertItem(items: CartItem[], product: Product, quantity: number): CartItem[] {
    const stockCap = this.stockLimit(product);
    const existing = items.find(item => item.id === product.id);
    const otherItemsCount = items
      .filter(item => item.id !== product.id)
      .reduce((acc, item) => acc + (item.quantity || 1), 0);
    const maxByCart = this.maxItems - otherItemsCount;

    if (!existing) {
      const q = Math.min(quantity, stockCap, maxByCart);
      if (q <= 0) {
        return items;
      }
      return [...items, { ...product, quantity: q }];
    }

    const proposed = (existing.quantity || 1) + quantity;
    const q = Math.min(proposed, stockCap, maxByCart);
    return items.map(item =>
      item.id === product.id ? { ...item, ...product, quantity: Math.max(1, q) } : item
    );
  }

  private notify(message: string) {
    this.cartMessageSignal.set(message);

    setTimeout(() => {
      if (this.cartMessageSignal() === message) {
        this.cartMessageSignal.set('');
      }
    }, 2400);
  }

  private createOrderId(date: Date): string {
    const stamp = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
      String(date.getHours()).padStart(2, '0'),
      String(date.getMinutes()).padStart(2, '0'),
      String(date.getSeconds()).padStart(2, '0'),
    ].join('');

    return `ORD-${stamp}-${Math.floor(100 + Math.random() * 900)}`;
  }
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
}
