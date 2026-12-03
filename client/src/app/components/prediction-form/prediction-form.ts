import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-prediction-form',
  imports: [FormsModule],
  templateUrl: './prediction-form.html'
})
export class PredictionForm {
  // De match komt van de ouder-component (Matches): [match]="match"
  @Input({ required: true }) match: any;

  // Met (save) geven we de voorspelling terug aan de ouder-component
  @Output() save = new EventEmitter<any>();

  homeScore = 0;
  awayScore = 0;

  onSubmit(): void {
    this.save.emit({
      matchId: this.match._id,
      homeScore: this.homeScore,
      awayScore: this.awayScore
    });
  }
}