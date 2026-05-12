import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './verify-email.component.html',
  styleUrl: './auth.component.css',
})
export class VerifyEmailComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  correo = signal('');
  codigo = signal('');
  loading = signal(false);
  resendLoading = signal(false);
  errorMessage = signal('');
  infoMessage = signal('');

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap.get('correo');
    if (q) {
      this.correo.set(decodeURIComponent(q));
    }
  }

  setCorreo(v: string) {
    this.correo.set(v);
  }

  setCodigo(v: string) {
    this.codigo.set(v.replace(/\D/g, '').slice(0, 6));
  }

  submit(event: Event) {
    event.preventDefault();
    if (this.loading()) return;

    const correo = this.correo().trim();
    const codigo = this.codigo().trim();

    if (!correo || codigo.length !== 6) {
      this.errorMessage.set('Ingresa tu correo y el código de 6 dígitos.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.verifyEmail(correo, codigo).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.error || 'No se pudo verificar el código.');
      },
    });
  }

  resend() {
    if (this.resendLoading()) return;
    const correo = this.correo().trim();
    if (!correo) {
      this.errorMessage.set('Indica tu correo para reenviar el código.');
      return;
    }
    this.resendLoading.set(true);
    this.errorMessage.set('');
    this.infoMessage.set('');

    this.auth.resendVerification(correo).subscribe({
      next: (r) => {
        this.resendLoading.set(false);
        this.infoMessage.set(r.message || 'Te enviamos un código nuevo. Revisa spam.');
      },
      error: (err) => {
        this.resendLoading.set(false);
        this.errorMessage.set(err?.error?.error || 'No se pudo reenviar el código.');
      },
    });
  }
}
