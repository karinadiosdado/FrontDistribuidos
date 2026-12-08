import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-wrap" style="display: grid; place-items: center; min-height: calc(100vh - 100px);">
      <div class="card" style="width: 100%; max-width: 520px; padding: 32px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="margin: 0; font-size: 1.75rem;">Crear Cuenta</h1>
          <p class="page-subtitle">Regístrate y recibe tu correo de bienvenida vía Resend</p>
        </div>

        @if (error) {
          <div class="alert-error">{{ error }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="label">Nombre completo *</label>
            <input class="input" name="name" required [(ngModel)]="name" placeholder="Ej. Karina Diosdado" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="label">Correo electrónico *</label>
              <input class="input" type="email" name="email" required [(ngModel)]="email" placeholder="correo@ejemplo.com" />
            </div>
            <div class="form-group">
              <label class="label">Teléfono</label>
              <input class="input" type="tel" name="phone" [(ngModel)]="phone" placeholder="55 1234 5678" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1.3fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="label">Dirección</label>
              <input class="input" name="address" [(ngModel)]="address" placeholder="Av. Reforma 123" />
            </div>
            <div class="form-group">
              <label class="label">Fecha de nacimiento</label>
              <input class="input" type="date" name="birthDate" [(ngModel)]="birthDate" />
            </div>
          </div>

          <div class="form-group">
            <label class="label">Contraseña segura *</label>
            <input class="input" type="password" name="password" required [(ngModel)]="password" placeholder="Mínimo 8 caracteres, Mayús, minús, número y símbolo" />
            <small style="color: var(--text-muted); font-size: 0.78rem;">
              Debe incluir mayúscula, minúscula, número y símbolo (ej. Cine2026!).
            </small>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 8px;" [disabled]="loading">
            {{ loading ? 'Registrando...' : 'Crear mi cuenta' }}
          </button>
        </form>

        <p style="margin-top: 20px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          ¿Ya tienes cuenta?
          <a routerLink="/login" style="color: var(--accent); font-weight: 600;">Inicia sesión</a>
        </p>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  phone = '';
  address = '';
  birthDate = '';
  loading = false;
  error = '';

  async onSubmit() {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.register({
        name: this.name.trim(),
        email: this.email.trim(),
        password: this.password,
        phone: this.phone.trim() || undefined,
        address: this.address.trim() || undefined,
        birthDate: this.birthDate || undefined,
      });
      await this.router.navigate(['/movies']);
    } catch (err) {
      this.error = extractErrorMessage(err, 'No se pudo completar el registro');
    } finally {
      this.loading = false;
    }
  }
}
