import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { Home } from './pages/home/home';
import { Matches } from './pages/matches/matches';

// Welke URL toont welke pagina.
export const routes: Routes = [
  { path: '', component: Home, canActivate: [authGuard] },
  { path: 'matches', component: Matches, canActivate: [authGuard], data: { playerOnly: true } },
  { path: '**', redirectTo: '' }
];