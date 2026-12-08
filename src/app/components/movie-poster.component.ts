import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-movie-poster',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (!posterUrl || failed) {
      <div class="poster-fallback">
        <div style="margin-top: 10px; font-weight: 700; font-size: 1rem;">{{ title }}</div>
        @if (genre) {
          <div style="margin-top: 4px; font-size: 0.8rem; color: #94a3b8;">{{ genre }}</div>
        }
      </div>
    } @else {
      <img [src]="posterUrl" [alt]="title" (error)="failed = true" loading="lazy" />
    }
  `,
})
export class MoviePosterComponent {
  @Input() posterUrl = '';
  @Input() title = '';
  @Input() genre = '';
  failed = false;
}
