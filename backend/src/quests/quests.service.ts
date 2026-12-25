import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../shared/database/database.service';
import { QuestDbRecord } from '../shared/database/models';
import { SaveQuestDto } from './dto/quest.dto';

@Injectable()
export class QuestsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getQuests(includeInactive: boolean): Promise<QuestDbRecord[]> {
    const quests = await this.databaseService.getQuests();
    return includeInactive ? quests : quests.filter((quest) => quest.isActive);
  }

  async getQuestById(id: string): Promise<QuestDbRecord> {
    const quest = await this.databaseService.getQuestById(id);
    if (!quest || !quest.isActive) {
      throw new NotFoundException('Квест не найден');
    }
    return quest;
  }

  async createQuest(dto: SaveQuestDto): Promise<QuestDbRecord> {
    const quest: QuestDbRecord = {
      ...this.normalize(dto),
      id: randomUUID(),
      rating: 0,
      reviewsCount: 0,
      isFeatured: dto.isFeatured ?? false,
      isActive: dto.isActive ?? true,
      createdAt: new Date().toISOString(),
    };

    return this.databaseService.createQuest(quest);
  }

  async updateQuest(id: string, dto: SaveQuestDto): Promise<QuestDbRecord> {
    const existing = await this.databaseService.getQuestById(id);
    if (!existing) {
      throw new NotFoundException('Квест не найден');
    }

    const updated: QuestDbRecord = {
      ...existing,
      ...this.normalize(dto),
      id: existing.id,
      rating: existing.rating,
      reviewsCount: existing.reviewsCount,
      isFeatured: dto.isFeatured ?? existing.isFeatured,
      isActive: dto.isActive ?? existing.isActive,
      createdAt: existing.createdAt,
    };

    return this.databaseService.replaceQuest(id, updated);
  }

  async deleteQuest(id: string): Promise<{ message: string; id: string }> {
    const existing = await this.databaseService.getQuestById(id);
    if (!existing) {
      throw new NotFoundException('Квест не найден');
    }

    const bookings = await this.databaseService.getBookings();
    const hasActiveBookings = bookings.some(
      (booking) =>
        booking.questId === id &&
        (booking.status === 'new' || booking.status === 'confirmed'),
    );

    if (hasActiveBookings) {
      throw new ConflictException(
        'Нельзя удалить квест, на который есть активные бронирования. Сначала отмените или завершите их.',
      );
    }

    await this.databaseService.deleteQuest(id);
    return { message: 'Квест удалён', id };
  }

  private normalize(dto: SaveQuestDto) {
    const cleanList = (items: string[] | undefined): string[] =>
      (items ?? []).map((item) => item.trim()).filter(Boolean);
    const route = cleanList(dto.route);
    const includes = cleanList(dto.includes);

    if (route.length < 2) {
      throw new BadRequestException('Добавьте минимум 2 содержательных этапа маршрута');
    }
    if (includes.length < 1) {
      throw new BadRequestException(
        'Добавьте хотя бы один содержательный пункт в «Что входит»',
      );
    }

    return {
      title: dto.title.trim(),
      category: dto.category,
      difficulty: dto.difficulty,
      durationMin: dto.durationMin,
      distanceKm: dto.distanceKm,
      price: dto.price,
      ageLimit: dto.ageLimit,
      maxParticipants: dto.maxParticipants,
      shortDesc: dto.shortDesc.trim(),
      description: dto.description.trim(),
      meetingPoint: dto.meetingPoint.trim(),
      route,
      includes,
      requirements: cleanList(dto.requirements),
    };
  }
}
