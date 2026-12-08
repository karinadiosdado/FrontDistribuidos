import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  CreateOrderResponse,
  Movie,
  Order,
  Payment,
  RentalPriceResponse,
} from '../models/api.models';
import { API_URL, AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  findAllMovies(params?: {
    page?: number;
    limit?: number;
    search?: string;
    genre?: string;
  }) {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.limit) httpParams = httpParams.set('limit', params.limit);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.genre && params.genre !== 'ALL') {
      httpParams = httpParams.set('genre', params.genre);
    }

    return firstValueFrom(
      this.http.get<{
        data: Movie[];
        meta: { total: number; page: number; lastPage: number };
      }>(`${API_URL}/movies`, { params: httpParams }),
    );
  }

  findOneMovie(id: number) {
    return firstValueFrom(this.http.get<Movie>(`${API_URL}/movies/${id}`));
  }

  getRentalPrice(id: number, days = 1) {
    return firstValueFrom(
      this.http.get<RentalPriceResponse>(
        `${API_URL}/movies/${id}/rental-price?days=${days}`,
      ),
    );
  }

  createMovie(payload: Partial<Movie> & { title: string; rentalPrice: number }) {
    return firstValueFrom(
      this.http.post<Movie>(`${API_URL}/movies`, payload),
    );
  }

  updateMovie(id: number, payload: Partial<Movie>) {
    return firstValueFrom(
      this.http.patch<Movie>(`${API_URL}/movies/${id}`, payload),
    );
  }

  deleteMovie(id: number) {
    return firstValueFrom(
      this.http.delete<{ status: number; message: string }>(
        `${API_URL}/movies/${id}`,
      ),
    );
  }

  createOrder(payload: { movieId: number; rentalDays: number }) {
    return firstValueFrom(
      this.http.post<CreateOrderResponse>(`${API_URL}/orders`, payload, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  getRentalHistory() {
    return firstValueFrom(
      this.http.get<{
        data: Order[];
        summary: {
          total: number;
          paid: number;
          pending: number;
          cancelled: number;
        };
      }>(`${API_URL}/orders/history`, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  cancelOrder(id: string) {
    return firstValueFrom(
      this.http.patch<Order>(
        `${API_URL}/orders/${id}/cancel`,
        {},
        { headers: this.auth.authHeaders() },
      ),
    );
  }

  getPayments() {
    return firstValueFrom(
      this.http.get<{
        data: Payment[];
        meta: { total: number; page: number; lastPage: number };
      }>(`${API_URL}/payments`, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  registerDirectPayment(payload: {
    orderId: string;
    movieTitle?: string;
    amount: number;
    currency?: string;
    paymentMethod?: string;
  }) {
    return firstValueFrom(
      this.http.post<Payment>(`${API_URL}/payments`, payload, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  confirmStripeSession(sessionId: string) {
    return firstValueFrom(
      this.http.post<Payment>(
        `${API_URL}/payments/confirm-session`,
        { sessionId },
        { headers: this.auth.authHeaders() },
      ),
    );
  }

  sendVerificationCode(email: string, name?: string) {
    return firstValueFrom(
      this.http.post<{ ok: boolean; code: string; id?: string }>(
        `${API_URL}/mails/code`,
        { email, name },
      ),
    );
  }
}
