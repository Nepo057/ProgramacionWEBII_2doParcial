import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './auth.component.css',
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  nombre = signal('');
  apellido = signal('');
  correo = signal('');
  telefono = signal('');
  password = signal('');
  passwordConfirm = signal('');
  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  passwordMismatch = computed(() => {
    if (!this.password() || !this.passwordConfirm()) return false;
    return this.password() !== this.passwordConfirm();
  });

  setNombre(v: string) { this.nombre.set(v); }
  setApellido(v: string) { this.apellido.set(v); }
  setCorreo(v: string) { this.correo.set(v); }
  setTelefono(v: string) { this.telefono.set(v); }
  setPassword(v: string) { this.password.set(v); }
  setPasswordConfirm(v: string) { this.passwordConfirm.set(v); }
  togglePassword() { this.showPassword.update(v => !v); }

  submit(event: Event) {
    event.preventDefault();
    if (this.loading()) return;

    const nombre = this.nombre().trim();
    const apellido = this.apellido().trim();
    const correo = this.correo().trim();
    const telefono = this.telefono().trim();
    const password = this.password();
    const confirm = this.passwordConfirm();

    if (!nombre || !apellido || !correo || !password) {
      this.errorMessage.set('Completa todos los campos obligatorios.');
      return;
    }
    if (password.length < 6) {
      this.errorMessage.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      this.errorMessage.set('Las contraseñas no coinciden.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.auth
      .register({ nombre, apellido, correo, telefono: telefono || undefined, password })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          if ('needsVerification' in res && res.needsVerification) {
            this.router.navigate(['/verificar-correo'], {
              queryParams: { correo: res.correo },
            });
            return;
          }
          this.router.navigateByUrl('/');
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(err?.error?.error || 'No se pudo crear la cuenta.');
        },
      });
  }
}
