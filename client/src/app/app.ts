import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html'
})
export class App {
  api = inject(ApiService);
  private router = inject(Router);

  async logout(): Promise<void> {
    await this.api.logout();
    this.router.navigateByUrl('/');
  }
}