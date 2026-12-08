import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Movie } from '../models/api.models';
import { extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-movie-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="closeModal.emit()">
      <div class="modal-panel" (click)="$event.stopPropagation()">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
          <h2 style="margin: 0;">{{ movie ? 'Editar Película' : 'Registrar Película' }}</h2>
          <button type="button" class="btn btn-secondary btn-sm" (click)="closeModal.emit()">✕</button>
        </div>

        @if (error) {
          <div class="alert-error">{{ error }}</div>
        }

        <form (ngSubmit)="submit()">
          <div class="form-group">
            <label class="label">Título *</label>
            <input class="input" name="title" required [(ngModel)]="form.title" placeholder="Ej. Matrix" />
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="label">Género</label>
              <select class="select" name="genre" [(ngModel)]="form.genre">
                @for (g of genres; track g) {
                  <option [value]="g">{{ g }}</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label class="label">Precio renta / día (MXN) *</label>
              <input class="input" type="number" name="rentalPrice" step="0.5" min="1" required [(ngModel)]="form.rentalPrice" />
            </div>
          </div>

          <div class="form-group">
            <label class="label">Director</label>
            <input class="input" name="director" [(ngModel)]="form.director" placeholder="Ej. Christopher Nolan" />
          </div>

          <div class="form-group">
            <label class="label">URL de Póster</label>
            <input class="input" name="posterUrl" [(ngModel)]="form.posterUrl" placeholder="https://..." />
          </div>

          <div class="form-group">
            <label class="label">Sinopsis</label>
            <textarea class="textarea" name="synopsis" rows="3" [(ngModel)]="form.synopsis" placeholder="Descripción breve..."></textarea>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px;">
            <button type="button" class="btn btn-secondary" (click)="closeModal.emit()">Cancelar</button>
            <button type="submit" class="btn btn-primary" [disabled]="saving">
              {{ saving ? 'Guardando...' : movie ? 'Actualizar' : 'Registrar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class MovieModalComponent implements OnInit {
  @Input() movie: Movie | null = null;
  @Input() onSaveFn!: (payload: Partial<Movie> & { title: string; rentalPrice: number }) => Promise<void>;
  @Output() closeModal = new EventEmitter<void>();

  genres = ['Acción', 'Animación', 'Ciencia Ficción', 'Comedia', 'Drama', 'Historia', 'Terror', 'Thriller'];
  saving = false;
  error = '';

  form = {
    title: '',
    synopsis: '',
    genre: 'Drama',
    director: '',
    releaseYear: 2024,
    duration: 120,
    rating: 4.5,
    rentalPrice: 40,
    posterUrl: '',
  };

  ngOnInit() {
    if (this.movie) {
      this.form = {
        title: this.movie.title,
        synopsis: this.movie.synopsis,
        genre: this.movie.genre,
        director: this.movie.director,
        releaseYear: this.movie.releaseYear,
        duration: this.movie.duration,
        rating: this.movie.rating,
        rentalPrice: this.movie.rentalPrice,
        posterUrl: this.movie.posterUrl,
      };
    }
  }

  async submit() {
    this.error = '';
    this.saving = true;
    try {
      await this.onSaveFn({
        title: this.form.title.trim(),
        synopsis: this.form.synopsis.trim(),
        genre: this.form.genre,
        director: this.form.director.trim() || 'Desconocido',
        releaseYear: Number(this.form.releaseYear) || 2024,
        duration: Number(this.form.duration) || 120,
        rating: Number(this.form.rating) || 4.5,
        rentalPrice: Number(this.form.rentalPrice),
        posterUrl: this.form.posterUrl.trim(),
      });
      this.closeModal.emit();
    } catch (err) {
      this.error = extractErrorMessage(err, 'Error al guardar película');
    } finally {
      this.saving = false;
    }
  }
}
