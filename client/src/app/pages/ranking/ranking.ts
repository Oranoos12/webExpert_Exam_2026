import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { containsText } from '../../utils/format';

@Component({
  selector: 'app-ranking',
  imports: [FormsModule],
  templateUrl: './ranking.html'
})
export class Ranking implements OnInit {
  api = inject(ApiService);

  ranking: any = null;
  search = '';
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    try {
      this.ranking = await this.api.getRanking();
    } catch (error: any) {
      this.errorMessage = error.message;
    }
  }

  // Zoeken op naam van de speler
  get filteredRanking(): any[] {
    const result: any[] = [];
    if (!this.ranking) {
      return result;
    }
    for (const row of this.ranking.ranking) {
      if (containsText(row.username, this.search)) {
        result.push(row);
      }
    }
    return result;
  }
}