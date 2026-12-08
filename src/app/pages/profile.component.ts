import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, extractErrorMessage } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { User } from '../models/api.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Mi Perfil</h1>
        </div>
      </div>

      @if (profile) {
        <div class="card" style="max-width: 640px; padding: 28px;">
          <div style="margin-bottom: 24px;">
            <h2 style="margin: 0;">{{ profile.name }}</h2>
            <div style="color: var(--text-muted); font-size: 0.9rem;">ID: {{ profile.id }}</div>
          </div>

          <div style="display: grid; gap: 14px; margin-bottom: 24px;">
            <div><strong>Correo:</strong> {{ profile.email }}</div>
            <div><strong>Teléfono:</strong> {{ profile.phone || 'No registrado' }}</div>
            <div><strong>Dirección:</strong> {{ profile.address || 'No registrada' }}</div>
            <div>
              <strong>Fecha de nacimiento:</strong>
              {{ profile.birthDate ? (profile.birthDate | date:'mediumDate') : 'No registrada' }}
            </div>
          </div>

          <button type="button" class="btn btn-secondary btn-sm" [disabled]="sendingCode" (click)="sendCode()">
            {{ sendingCode ? 'Enviando...' : 'Enviar código de verificación por Resend' }}
          </button>

          @if (codeMsg) {
            <div class="alert-success" style="margin-top: 14px; margin-bottom: 0;">{{ codeMsg }}</div>
          }
          @if (codeErr) {
            <div class="alert-error" style="margin-top: 14px; margin-bottom: 0;">{{ codeErr }}</div>
          }
        </div>
      }
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private auth = inject(AuthService);
  private api = inject(ApiService);

  profile: User | null = this.auth.user();
  sendingCode = false;
  codeMsg = '';
  codeErr = '';

  async ngOnInit() {
    try {
      this.profile = await this.auth.getProfile();
    } catch {
      this.profile = this.auth.user();
    }
  }

  async sendCode() {
    if (!this.profile) return;
    this.sendingCode = true;
    this.codeMsg = '';
    this.codeErr = '';
    try {
      const res = await this.api.sendVerificationCode(this.profile.email, this.profile.name);
      this.codeMsg = `Código enviado vía Resend (ID: ${res.id ?? 'OK'})`;
    } catch (err) {
      this.codeErr = extractErrorMessage(err, 'Error enviando código vía Resend');
    } finally {
      this.sendingCode = false;
    }
  }
}
