import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  Quest,
} from '../../interfaces/interfaces';
import { formatDuration, formatPrice } from '../../utils/format.util';

@Component({
  selector: 'app-quest-card',
  imports: [RouterLink],
  templateUrl: './quest-card.html',
})
export class QuestCard {
  public readonly quest = input.required<Quest>();
  public readonly index = input(1);

  public categoryLabel(quest: Quest): string {
    return CATEGORY_LABELS[quest.category] ?? quest.category;
  }

  public difficultyLabel(quest: Quest): string {
    return DIFFICULTY_LABELS[quest.difficulty] ?? quest.difficulty;
  }

  public duration(minutes: number): string {
    return formatDuration(minutes);
  }

  public price(value: number): string {
    return formatPrice(value);
  }
}
