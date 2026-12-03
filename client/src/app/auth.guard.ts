import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ApiService } from './services/api.service';

// Wordt uitgevoerd vóór elke paginawissel (zie canActivate in app.routes.ts).
// Pagina's met data: { playerOnly: true } zijn alleen voor een ingelogde player.
export const authGuard: CanActivateFn = async function (route) {
  const api = inject(ApiService);
  const router = inject(Router);

  if (!api.loginChecked) {
    await api.checkLogin();
  }
  if (route.data['playerOnly'] && api.user.role !== 'player') {
    return router.parseUrl('/');
  }
  return true;
};