import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html'
})
export class Home {
  api = inject(ApiService);
  private router = inject(Router);

  username = '';
  password = '';
  errorMessage = '';
  loading = false;

  async login(): Promise<void> {
    this.errorMessage = '';
    this.loading = true;
    try {
      await this.api.login(this.username, this.password);
      this.username = '';
      this.password = '';
      if (this.api.user.role === 'player') {
        this.router.navigateByUrl('/matches');
      }
    } catch (error: any) {
      this.errorMessage = error.message;
    } finally {
      this.loading = false;
    }
  }
}