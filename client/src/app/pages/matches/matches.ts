import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PredictionForm } from '../../components/prediction-form/prediction-form';
import { formatDate, containsText } from '../../utils/format';

@Component({
  selector: 'app-matches',
  imports: [FormsModule, PredictionForm],
  templateUrl: './matches.html'
})
export class Matches implements OnInit {
  private api = inject(ApiService);

  matches: any[] = [];
  predictions: any[] = [];
  search = '';
  errorMessage = '';
  successMessage = '';
  loading = false;

  // Wordt één keer uitgevoerd als de pagina verschijnt.
  async ngOnInit(): Promise<void> {
    this.loading = true;
    try {
      this.matches = await this.api.getUpcomingMatches();
      this.predictions = await this.api.getPredictions();
    } catch (error: any) {
      this.errorMessage = error.message;
    } finally {
      this.loading = false;
    }
  }

  // Alleen de matches waarvan een teamnaam het zoekwoord bevat
  get filteredMatches(): any[] {
    const result: any[] = [];
    for (const match of this.matches) {
      if (containsText(match.homeTeam.name, this.search) || containsText(match.awayTeam.name, this.search)) {
        result.push(match);
      }
    }
    return result;
  }

  // Heeft de speler al een voorspelling voor deze match?
  findPrediction(matchId: string): any {
    for (const prediction of this.predictions) {
      if (prediction.match._id === matchId) {
        return prediction;
      }
    }
    return null;
  }

  // Is de match al begonnen?
  isClosed(match: any): boolean {
    return new Date(match.kickoffTime) <= new Date();
  }

  showDate(value: string): string {
    return formatDate(value);
  }

  async savePrediction(prediction: any): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';
    try {
      await this.api.placePrediction(prediction.matchId, prediction.homeScore, prediction.awayScore);
      this.predictions = await this.api.getPredictions();
      this.successMessage = 'Je voorspelling is opgeslagen!';
    } catch (error: any) {
      this.errorMessage = error.message;
    }
  }
}