import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login.component';
import { RegisterComponent } from './pages/register.component';
import { CatalogComponent } from './pages/catalog.component';
import { MovieDetailComponent } from './pages/movie-detail.component';
import { RentMovieComponent } from './pages/rent-movie.component';
import { PaymentSuccessComponent } from './pages/payment-success.component';
import { PaymentCancelComponent } from './pages/payment-cancel.component';
import { MyRentalsComponent } from './pages/my-rentals.component';
import { PaymentsHistoryComponent } from './pages/payments-history.component';
import { ProfileComponent } from './pages/profile.component';

export const routes: Routes = [
  { path: '', redirectTo: 'movies', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'movies', component: CatalogComponent },
  { path: 'movies/:id', component: MovieDetailComponent },
  { path: 'rent/:id', component: RentMovieComponent, canActivate: [authGuard] },
  { path: 'payment-success', component: PaymentSuccessComponent, canActivate: [authGuard] },
  { path: 'payment-cancel', component: PaymentCancelComponent, canActivate: [authGuard] },
  { path: 'my-rentals', component: MyRentalsComponent, canActivate: [authGuard] },
  { path: 'payments', component: PaymentsHistoryComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'movies' },
];
