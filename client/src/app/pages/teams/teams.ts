import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { containsText } from '../../utils/format';

@Component({
  selector: 'app-teams',
  imports: [FormsModule],
  templateUrl: './teams.html'
})
export class Teams implements OnInit {
  private api = inject(ApiService);

  teams: any[] = [];
  search = '';
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    try {
      this.teams = await this.api.getTeams();
    } catch (error: any) {
      this.errorMessage = error.message;
    }
  }

  // Zoeken op naam of stad
  get filteredTeams(): any[] {
    const result: any[] = [];
    for (const team of this.teams) {
      if (containsText(team.name, this.search) || containsText(team.city, this.search)) {
        result.push(team);
      }
    }
    return result;
  }
}