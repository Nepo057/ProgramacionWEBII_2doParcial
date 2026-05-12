import { AfterViewInit, Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { CarritoService } from '../../services/carrito.service';
import { PaypalService } from '../../services/paypal.service';
<<<<<<< HEAD
import { AddressesService, SavedAddress } from '../../services/addresses.service';
import { AuthService } from '../../services/auth.service';
import { EmailService } from '../../services/email.service';
=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

declare const paypal: any;

<<<<<<< HEAD
type CheckoutStep = 'delivery' | 'address' | 'payment' | 'review';
type AddressMode = 'select' | 'form';

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements AfterViewInit {
  @ViewChild('paypalButtonContainer')
<<<<<<< HEAD
  paypalButtonContainer?: ElementRef<HTMLDivElement>;

  private carritoService = inject(CarritoService);
  private paypalService = inject(PaypalService);
  private addressesService = inject(AddressesService);
  private authService = inject(AuthService);
  private emailService = inject(EmailService);

  carrito = this.carritoService.checkoutItems;
  lastOrder = this.carritoService.lastOrder;
  savedAddresses = this.addressesService.addresses;

  activeStep = signal<CheckoutStep>('delivery');
  total = computed(() => this.carritoService.checkoutTotal());
  ivaRate = 0.16;
  subtotalBeforeTax = computed(() => this.total() / (1 + this.ivaRate));
  ivaIncluded = computed(() => this.total() - this.subtotalBeforeTax());
  itemCount = computed(() => this.carrito().length);

  deliveryMethod = signal<'home' | 'pickup'>('home');
  pickupBranch = signal('Sucursal Centro · Av. Juárez 123, Guadalajara');

  addressMode = signal<AddressMode>('select');
  selectedAddressId = signal<string | null>(null);

  buyerName = signal('');
  phone = signal('');
  street = signal('');
  noNumber = signal(false);
  state = signal('');
  city = signal('');
  locality = signal('');
  neighborhood = signal('');
  zipCode = signal('');
  interior = signal('');
  saveAddress = signal(true);

  purchaseComplete = computed(() => this.itemCount() === 0 && !!this.lastOrder());

  fullAddress = computed(() => {
    const parts = [
      this.street(),
      this.noNumber() ? 'sin número' : '',
      this.interior() ? `Int. ${this.interior()}` : '',
      this.neighborhood(),
      this.locality(),
      this.city(),
      this.state(),
      this.zipCode() ? `CP ${this.zipCode()}` : '',
    ].filter(part => !!part && !!part.trim());

    return parts.join(', ');
  });

  selectedAddress = computed<SavedAddress | null>(() => {
    const id = this.selectedAddressId();
    if (!id) return null;
    return this.savedAddresses().find(a => a.id === id) ?? null;
  });

  effectiveAddressLine = computed(() => {
    if (this.deliveryMethod() === 'pickup') {
      return this.pickupBranch();
    }
    const saved = this.selectedAddress();
    if (saved) {
      const parts = [
        saved.street,
        saved.noNumber ? 'sin número' : '',
        saved.interior ? `Int. ${saved.interior}` : '',
        saved.neighborhood,
        saved.locality,
        saved.city,
        saved.state,
        saved.zipCode ? `CP ${saved.zipCode}` : '',
      ].filter(p => !!p && !!p.trim());
      return parts.join(', ');
    }
    return this.fullAddress();
  });

  effectiveBuyerName = computed(() => {
    const saved = this.selectedAddress();
    if (saved) return saved.buyerName;
    return this.buyerName();
  });

  effectivePhone = computed(() => {
    const saved = this.selectedAddress();
    if (saved) return saved.phone;
    return this.phone();
  });

  formAddressComplete = computed(() =>
    !!this.buyerName().trim() &&
    !!this.phone().trim() &&
    !!this.street().trim() &&
    !!this.state().trim() &&
    !!this.city().trim() &&
    !!this.neighborhood().trim() &&
    !!this.zipCode().trim()
  );

  addressReady = computed(() => {
    if (this.deliveryMethod() === 'pickup') return true;
    if (this.addressMode() === 'select') {
      return !!this.selectedAddressId();
    }
    return this.formAddressComplete();
  });

  deliveryLabel = computed(() => {
    if (this.deliveryMethod() === 'pickup') {
      return `Retiro en sucursal · ${this.pickupBranch()}`;
    }
    return 'Envío a domicilio · gratis · llega en 2 a 4 días';
  });

  mensaje = signal('');

  constructor() {
    if (this.savedAddresses().length === 0) {
      this.addressMode.set('form');
    } else {
      this.addressMode.set('select');
      this.selectedAddressId.set(this.savedAddresses()[0]?.id ?? null);
    }
  }

  async ngAfterViewInit(): Promise<void> {
    if (this.activeStep() === 'review') {
      await this.renderPaypalButton();
    }
  }

  setBuyerName(value: string) { this.buyerName.set(value); }
  setPhone(value: string) { this.phone.set(value); }
  setStreet(value: string) { this.street.set(value); }
  setNoNumber(value: boolean) { this.noNumber.set(value); }
  setState(value: string) { this.state.set(value); }
  setCity(value: string) { this.city.set(value); }
  setLocality(value: string) { this.locality.set(value); }
  setNeighborhood(value: string) { this.neighborhood.set(value); }
  setZipCode(value: string) { this.zipCode.set(value); }
  setInterior(value: string) { this.interior.set(value); }
  setSaveAddress(value: boolean) { this.saveAddress.set(value); }

  setDelivery(method: 'home' | 'pickup') {
    this.deliveryMethod.set(method);
  }

  selectSavedAddress(id: string) {
    this.selectedAddressId.set(id);
  }

  showAddressForm() {
    this.addressMode.set('form');
    this.selectedAddressId.set(null);
    this.clearAddressForm();
  }

  cancelAddressForm() {
    if (this.savedAddresses().length > 0) {
      this.addressMode.set('select');
      this.selectedAddressId.set(this.savedAddresses()[0].id);
    }
  }

  removeAddress(id: string) {
    this.addressesService.remove(id);
    if (this.selectedAddressId() === id) {
      const next = this.savedAddresses()[0]?.id ?? null;
      this.selectedAddressId.set(next);
      if (!next) {
        this.addressMode.set('form');
      }
    }
  }

  descargarRecibo() {
    const order = this.lastOrder();
    if (order) {
      this.carritoService.descargarReciboXml(order);
    }
  }

  goToStep(step: CheckoutStep) {
    if (step === 'address' && this.deliveryMethod() === 'pickup') {
      step = 'payment';
    }
    this.activeStep.set(step);
    this.mensaje.set('');

    if (step === 'review') {
      setTimeout(() => void this.renderPaypalButton());
    }
  }

  continueFromDelivery() {
    if (this.deliveryMethod() === 'pickup') {
      this.goToStep('payment');
      return;
    }
    this.goToStep('address');
  }

  continueFromAddress() {
    if (!this.addressReady()) {
      this.mensaje.set('Completa los datos de la dirección o selecciona una guardada.');
      return;
    }

    if (this.addressMode() === 'form' && this.saveAddress()) {
      const saved = this.addressesService.add({
        label: this.addressesService.buildLabel({
          street: this.street(),
          city: this.city(),
          state: this.state(),
        }),
        buyerName: this.buyerName().trim(),
        phone: this.phone().trim(),
        street: this.street().trim(),
        noNumber: this.noNumber(),
        state: this.state().trim(),
        city: this.city().trim(),
        locality: this.locality().trim(),
        neighborhood: this.neighborhood().trim(),
        zipCode: this.zipCode().trim(),
        interior: this.interior().trim(),
      });
      this.selectedAddressId.set(saved.id);
      this.addressMode.set('select');
    }

    this.goToStep('payment');
  }

  continueFromPayment() {
    this.goToStep('review');
  }

  private clearAddressForm() {
    this.buyerName.set('');
    this.phone.set('');
    this.street.set('');
    this.noNumber.set(false);
    this.state.set('');
    this.city.set('');
    this.locality.set('');
    this.neighborhood.set('');
    this.zipCode.set('');
    this.interior.set('');
    this.saveAddress.set(true);
=======
  paypalButtonContainer!: ElementRef<HTMLDivElement>;

  private carritoService = inject(CarritoService);
  private paypalService = inject(PaypalService);

  carrito = this.carritoService.productos;
  total = computed(() => this.carritoService.total());

  mensaje = signal('');

  async ngAfterViewInit(): Promise<void> {
    await this.renderPaypalButton();
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  }

  private async renderPaypalButton(): Promise<void> {
    if (this.carrito().length === 0) {
      return;
    }

    if (!this.paypalButtonContainer) {
      return;
    }

    try {
      this.mensaje.set('Cargando botón de PayPal...');
      await this.loadPaypalSdk();
    } catch (error) {
      console.error('Error al cargar PayPal:', error);
      this.mensaje.set('No se pudo cargar PayPal. Verifica que el backend esté corriendo en el puerto 3000.');
      return;
    }

    this.paypalButtonContainer.nativeElement.innerHTML = '';
    this.mensaje.set('');

    paypal.Buttons({
      createOrder: async () => {
        try {
          const response = await firstValueFrom(
            this.paypalService.crearOrden({
              items: this.carrito(),
              total: this.total()
            })
          );

          return response.id;
        } catch (error) {
          console.error('Error al crear la orden:', error);
<<<<<<< HEAD
          const msg =
            (error as { error?: { error?: string } })?.error?.error ??
            'No se pudo crear la orden. Comprueba el inventario e intenta otra vez.';
          this.mensaje.set(msg);
=======
          this.mensaje.set('No se pudo crear la orden.');
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
          throw error;
        }
      },

      onApprove: async (data: any) => {
        try {
<<<<<<< HEAD
          const items = this.carrito().map(p => ({
            id: p.id,
            quantity: p.quantity || 1
          }));
          const capture = await firstValueFrom(
            this.paypalService.capturarOrden(data.orderID, items)
          );

          console.log('Pago capturado:', capture);
          const receipt = this.completePurchase('PayPal');

          if (receipt) {
            this.mensaje.set(`Pago realizado correctamente. Folio ${receipt.id}.`);
            void this.enviarReciboPorCorreo(receipt);
          } else {
            this.mensaje.set('Pago realizado correctamente.');
          }

          if (this.paypalButtonContainer) {
            this.paypalButtonContainer.nativeElement.innerHTML = '';
          }
        } catch (error) {
          console.error('Error al capturar el pago:', error);
          const msg =
            (error as { error?: { error?: string } })?.error?.error ??
            'Ocurrió un error al capturar el pago.';
          this.mensaje.set(msg);
=======
          const capture = await firstValueFrom(
            this.paypalService.capturarOrden(data.orderID)
          );

          console.log('Pago capturado:', capture);
          this.mensaje.set('Pago realizado correctamente.');
          this.carritoService.vaciar();
          this.paypalButtonContainer.nativeElement.innerHTML = '';
        } catch (error) {
          console.error('Error al capturar el pago:', error);
          this.mensaje.set('Ocurrió un error al capturar el pago.');
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
        }
      },

      onCancel: () => {
        this.mensaje.set('El usuario canceló el pago.');
      },

      onError: (error: any) => {
        console.error('Error PayPal:', error);
        this.mensaje.set('Error en el proceso de PayPal.');
      }
    }).render(this.paypalButtonContainer.nativeElement);
  }

<<<<<<< HEAD
  private completePurchase(paymentMethod: string) {
    return this.carritoService.registrarCompra({
      buyerName: this.effectiveBuyerName().trim() || 'Cliente invitado',
      address: this.effectiveAddressLine() || 'Dirección no especificada',
      deliveryMethod: this.deliveryLabel(),
      paymentMethod,
    });
  }

  /** Envío de recibo en segundo plano; sin validaciones de correo en la UI. */
  private enviarReciboPorCorreo(receipt: NonNullable<ReturnType<CarritoService['registrarCompra']>>): void {
    const user = this.authService.user();
    const xml = this.carritoService.buildReceiptXml(receipt);
    if (!xml) return;

    firstValueFrom(
      this.emailService.enviarRecibo({
        to: user?.correo ?? '',
        customerName: receipt.buyerName,
        orderId: receipt.id,
        xmlContent: xml,
        total: receipt.total,
      })
    ).catch(err => console.error('Recibo por correo (silencioso):', err));
  }

=======
>>>>>>> 8a47283b75d7b7a459a980f7130aed3f425b7e06
  private async loadPaypalSdk(): Promise<void> {
    if (typeof paypal !== 'undefined') {
      return;
    }

    const config = await firstValueFrom(this.paypalService.obtenerConfig());
    const existingScript = document.querySelector<HTMLScriptElement>('script[data-paypal-sdk]');

    if (existingScript) {
      await this.waitForPaypalSdk(existingScript);
      return;
    }

    const script = document.createElement('script');
    script.dataset['paypalSdk'] = 'true';
    script.src = `https://www.paypal.com/sdk/js?client-id=${config.clientId}&currency=${config.currency}`;
    script.async = true;
    document.body.appendChild(script);

    await this.waitForPaypalSdk(script);
  }

  private waitForPaypalSdk(script: HTMLScriptElement): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof paypal !== 'undefined') {
        resolve();
        return;
      }

      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => reject(new Error('No se pudo cargar el SDK de PayPal')), {
        once: true,
      });
    });
  }
}
