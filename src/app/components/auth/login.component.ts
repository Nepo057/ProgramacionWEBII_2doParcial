import { Component, inject, signal } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './auth.component.css',
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  correo = signal('');
  password = signal('');
  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  setCorreo(value: string) { this.correo.set(value); }
  setPassword(value: string) { this.password.set(value); }
  togglePassword() { this.showPassword.update(v => !v); }

  submit(event: Event) {
    event.preventDefault();
    if (this.loading()) return;

    const correo = this.correo().trim();
    const password = this.password();

    if (!correo || !password) {
      this.errorMessage.set('Ingresa tu correo y contraseña.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth.login({ correo, password }).subscribe({
      next: () => {
        this.loading.set(false);
        const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/';
        this.router.navigateByUrl(redirect);
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 403 && err?.error?.code === 'EMAIL_NOT_VERIFIED') {
          const c = err.error?.correo || correo;
          this.router.navigate(['/verificar-correo'], { queryParams: { correo: c } });
          return;
        }
        this.errorMessage.set(err?.error?.error || 'No se pudo iniciar sesión.');
      },
    });
  }
}
