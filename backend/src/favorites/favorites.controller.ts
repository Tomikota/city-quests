import {
  Controller,
  Delete,
  Get,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SafeUser } from '../shared/database/models';
import { FavoritesService } from './favorites.service';

@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  async getFavorites(@CurrentUser() user: SafeUser) {
    return { questIds: await this.favoritesService.getFavoriteIds(user.id) };
  }

  @Put(':questId')
  async addFavorite(
    @CurrentUser() user: SafeUser,
    @Param('questId') questId: string,
  ) {
    return { questIds: await this.favoritesService.addFavorite(user.id, questId) };
  }

  @Delete(':questId')
  async removeFavorite(
    @CurrentUser() user: SafeUser,
    @Param('questId') questId: string,
  ) {
    return {
      questIds: await this.favoritesService.removeFavorite(user.id, questId),
    };
  }
}
