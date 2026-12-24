import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { formatDate } from '../../utils/format';

@Component({
  selector: 'app-predictions',
  imports: [FormsModule],
  templateUrl: './predictions.html'
})
export class Predictions implements OnInit {
  private api = inject(ApiService);

  predictions: any[] = [];
  filter = 'all';
  errorMessage = '';

  async ngOnInit(): Promise<void> {
    try {
      this.predictions = await this.api.getPredictions();
    } catch (error: any) {
      this.errorMessage = error.message;
    }
  }

  // Filter: alle, nog open (geen punten) of afgelopen (met punten)
  get filteredPredictions(): any[] {
    const result: any[] = [];
    for (const prediction of this.predictions) {
      if (this.filter === 'all') {
        result.push(prediction);
      } else if (this.filter === 'open' && prediction.points === null) {
        result.push(prediction);
      } else if (this.filter === 'finished' && prediction.points !== null) {
        result.push(prediction);
      }
    }
    return result;
  }

  get totalPoints(): number {
    let total = 0;
    for (const prediction of this.predictions) {
      if (prediction.points !== null) {
        total = total + prediction.points;
      }
    }
    return total;
  }

  showDate(value: string): string {
    return formatDate(value);
  }
}