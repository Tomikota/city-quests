import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { QuestCard } from '../../shared/components/quest-card/quest-card';
import {
  CATEGORY_OPTIONS,
  CATEGORY_VALUES,
  DIFFICULTY_LABELS,
  DIFFICULTY_OPTIONS,
  Quest,
  QuestCategory,
} from '../../shared/interfaces/interfaces';
import { QuestService } from '../../shared/services/quest.service';

type SortMode = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'duration-asc';

@Component({
  selector: 'app-catalog',
  imports: [RouterLink, QuestCard],
  templateUrl: './catalog.html',
})
export class Catalog implements OnInit {
  public readonly questService = inject(QuestService);
  private readonly route = inject(ActivatedRoute);

  public readonly categories = CATEGORY_OPTIONS;
  public readonly difficulties = DIFFICULTY_OPTIONS;
  public readonly difficultyLabels = DIFFICULTY_LABELS;
  public readonly priceOptions = [
    { value: '0', label: 'Любая цена' },
    { value: '500', label: 'до 500 ₽' },
    { value: '800', label: 'до 800 ₽' },
    { value: '1200', label: 'до 1 200 ₽' },
  ];

  public readonly search = signal('');
  public readonly category = signal<'all' | QuestCategory>('all');
  public readonly difficulty = signal<'all' | 'easy' | 'medium' | 'hard'>('all');
  public readonly maxPrice = signal(0);
  public readonly sort = signal<SortMode>('popular');

  public readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const category = this.category();
    const difficulty = this.difficulty();
    const maxPrice = this.maxPrice();

    const list = this.questService.quests().filter((quest) => {
      if (category !== 'all' && quest.category !== category) {
        return false;
      }
      if (difficulty !== 'all' && quest.difficulty !== difficulty) {
        return false;
      }
      if (maxPrice > 0 && quest.price > maxPrice) {
        return false;
      }
      if (query) {
        const haystack = [
          quest.title,
          quest.shortDesc,
          quest.description,
          quest.meetingPoint,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => this.compare(a, b, this.sort()));
  });

  public readonly categoryLabel = computed(() => {
    const value = this.category();
    return value === 'all'
      ? ''
      : (CATEGORY_OPTIONS.find((item) => item.value === value)?.label ?? '');
  });

  public readonly hasActiveFilters = computed(
    () =>
      this.search().trim() !== '' ||
      this.category() !== 'all' ||
      this.difficulty() !== 'all' ||
      this.maxPrice() > 0 ||
      this.sort() !== 'popular',
  );

  public ngOnInit(): void {
    this.questService.loadQuests();
    this.route.queryParamMap.subscribe((params) => {
      const category = params.get('category');
      if (category && (CATEGORY_VALUES as string[]).includes(category)) {
        this.category.set(category as QuestCategory);
      }
    });
  }

  public resetFilters(): void {
    this.search.set('');
    this.category.set('all');
    this.difficulty.set('all');
    this.maxPrice.set(0);
    this.sort.set('popular');
  }

  public onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  public onSelect(event: Event, setter: (value: string) => void): void {
    setter((event.target as HTMLSelectElement).value);
  }

  public readonly setCategory = (value: string): void => {
    if (value === 'all' || (CATEGORY_VALUES as string[]).includes(value)) {
      this.category.set(value as 'all' | QuestCategory);
    }
  };

  public readonly setDifficulty = (value: string): void => {
    if (value === 'all' || (DIFFICULTY_OPTIONS as string[]).includes(value)) {
      this.difficulty.set(value as 'all' | 'easy' | 'medium' | 'hard');
    }
  };

  public readonly setMaxPrice = (value: string): void => {
    const parsed = Number(value);
    this.maxPrice.set(Number.isFinite(parsed) && parsed > 0 ? parsed : 0);
  };

  public readonly setSort = (value: string): void => {
    const allowed: SortMode[] = [
      'popular',
      'rating',
      'price-asc',
      'price-desc',
      'duration-asc',
    ];
    if ((allowed as string[]).includes(value)) {
      this.sort.set(value as SortMode);
    }
  };

  private compare(a: Quest, b: Quest, mode: SortMode): number {
    switch (mode) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'duration-asc':
        return a.durationMin - b.durationMin;
      case 'rating':
        return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
      default:
        if (b.isFeatured !== a.isFeatured) {
          return Number(b.isFeatured) - Number(a.isFeatured);
        }
        if (b.rating !== a.rating) {
          return b.rating - a.rating;
        }
        return b.reviewsCount - a.reviewsCount;
    }
  }
}
