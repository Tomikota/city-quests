import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuestCard } from '../../shared/components/quest-card/quest-card';
import {
  CATEGORY_OPTIONS,
  QuestCategory,
} from '../../shared/interfaces/interfaces';
import { AuthService } from '../../shared/services/auth.service';
import { QuestService } from '../../shared/services/quest.service';
import { formatDuration } from '../../shared/utils/format.util';

@Component({
  selector: 'app-home',
  imports: [RouterLink, QuestCard],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  public readonly questService = inject(QuestService);
  public readonly auth = inject(AuthService);
  public readonly categories = CATEGORY_OPTIONS;

  public readonly featured = computed(() =>
    this.questService
      .quests()
      .filter((quest) => quest.isFeatured)
      .slice(0, 3),
  );

  public readonly questCount = computed(() => this.questService.quests().length);

  public readonly categoryCount = computed(
    () => new Set(this.questService.quests().map((quest) => quest.category)).size,
  );

  public readonly averageRating = computed(() => {
    const rated = this.questService.quests().filter((quest) => quest.reviewsCount > 0);
    if (rated.length === 0) {
      return '—';
    }
    const sum = rated.reduce((total, quest) => total + quest.rating, 0);
    return (sum / rated.length).toFixed(1);
  });

  public readonly totalDuration = computed(() =>
    formatDuration(
      this.questService.quests().reduce((sum, quest) => sum + quest.durationMin, 0),
    ),
  );

  public ngOnInit(): void {
    this.questService.loadQuests();
  }

  public countByCategory(category: QuestCategory): number {
    return this.questService
      .quests()
      .filter((quest) => quest.category === category).length;
  }
}
