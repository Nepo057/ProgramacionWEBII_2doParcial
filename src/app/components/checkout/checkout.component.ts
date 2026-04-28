import { AfterViewInit, Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { CarritoService } from '../../services/carrito.service';
import { PaypalService } from '../../services/paypal.service';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

declare const paypal: any;

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent implements AfterViewInit {
  @ViewChild('paypalButtonContainer')
  paypalButtonContainer!: ElementRef<HTMLDivElement>;

  private carritoService = inject(CarritoService);
  private paypalService = inject(PaypalService);

  carrito = this.carritoService.productos;
  total = computed(() => this.carritoService.total());

  mensaje = signal('');

  async ngAfterViewInit(): Promise<void> {
    await this.renderPaypalButton();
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
          this.mensaje.set('No se pudo crear la orden.');
          throw error;
        }
      },

      onApprove: async (data: any) => {
        try {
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
