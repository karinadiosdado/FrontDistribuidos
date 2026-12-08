import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container page-wrap" style="display: grid; place-items: center; min-height: calc(100vh - 100px);">
      <div class="card" style="width: 100%; max-width: 440px; padding: 32px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="margin: 0; font-size: 1.75rem;">Iniciar Sesión</h1>
          <p class="page-subtitle">Accede a tu cuenta para rentar películas</p>
        </div>

        @if (error) {
          <div class="alert-error">{{ error }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="label">Correo electrónico</label>
            <input class="input" type="email" name="email" required [(ngModel)]="email" placeholder="correo@ejemplo.com" />
          </div>

          <div class="form-group">
            <label class="label">Contraseña</label>
            <input class="input" type="password" name="password" required [(ngModel)]="password" placeholder="••••••••" />
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 6px;" [disabled]="loading">
            {{ loading ? 'Ingresando...' : 'Entrar' }}
          </button>
        </form>

        <p style="margin-top: 20px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          ¿Aún no tienes cuenta?
          <a routerLink="/register" style="color: var(--accent); font-weight: 600;">Regístrate aquí</a>
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  loading = false;
  error = '';

  async onSubmit() {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.login(this.email.trim(), this.password);
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/movies';
      await this.router.navigateByUrl(returnUrl);
    } catch (err) {
      this.error = extractErrorMessage(err, 'Credenciales inválidas');
    } finally {
      this.loading = false;
    }
  }
}
