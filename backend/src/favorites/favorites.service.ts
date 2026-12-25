import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../shared/database/database.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getFavoriteIds(userId: string): Promise<string[]> {
    const record = await this.databaseService.getFavorites(userId);
    return record?.questIds ?? [];
  }

  async addFavorite(userId: string, questId: string): Promise<string[]> {
    const quest = await this.databaseService.getQuestById(questId);
    if (!quest || !quest.isActive) {
      throw new NotFoundException('Квест не найден');
    }

    const ids = await this.getFavoriteIds(userId);
    if (!ids.includes(questId)) {
      ids.push(questId);
      await this.databaseService.saveFavorites(userId, ids);
    }
    return ids;
  }

  async removeFavorite(userId: string, questId: string): Promise<string[]> {
    const ids = (await this.getFavoriteIds(userId)).filter(
      (id) => id !== questId,
    );
    await this.databaseService.saveFavorites(userId, ids);
    return ids;
  }
}
