import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { Home } from './pages/home/home';
import { Matches } from './pages/matches/matches';
import { Teams } from './pages/teams/teams';
import { Predictions } from './pages/predictions/predictions';
import { Ranking } from './pages/ranking/ranking';

// Welke URL toont welke pagina.
export const routes: Routes = [
  { path: '', component: Home, canActivate: [authGuard] },
  { path: 'matches', component: Matches, canActivate: [authGuard], data: { playerOnly: true } },
  { path: 'teams', component: Teams, canActivate: [authGuard], data: { playerOnly: true } },
  { path: 'predictions', component: Predictions, canActivate: [authGuard], data: { playerOnly: true } },
  { path: 'ranking', component: Ranking, canActivate: [authGuard], data: { playerOnly: true } },
  { path: '**', redirectTo: '' }
];