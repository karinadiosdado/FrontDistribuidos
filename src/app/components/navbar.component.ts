import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar-inner" style="justify-content: flex-end;">
        <nav class="nav-links">
          <a routerLink="/movies" routerLinkActive="active" class="nav-link">
            Catálogo
          </a>

          @if (auth.user()) {
            <a routerLink="/my-rentals" routerLinkActive="active" class="nav-link">
              Mis Rentas
            </a>
            <a routerLink="/payments" routerLinkActive="active" class="nav-link">
              Pagos
            </a>
            <a routerLink="/profile" routerLinkActive="active" class="nav-link">
              {{ auth.user()?.name?.split(' ')?.[0] }}
            </a>
            <button type="button" (click)="logout()" class="btn btn-secondary btn-sm">
              Salir
            </button>
          } @else {
            <a routerLink="/login" routerLinkActive="active" class="nav-link">
              Iniciar sesión
            </a>
            <a routerLink="/register" class="btn btn-primary btn-sm">
              Registrarse
            </a>
          }
        </nav>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
