import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { AuthService } from '../auth/auth.service';
import type { AuthenticatedRequest } from '../auth/auth.service';
import { SaveQuestDto } from './dto/quest.dto';
import { QuestsService } from './quests.service';

@Controller('quests')
export class QuestsController {
  constructor(
    private readonly questsService: QuestsService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  async getQuests(
    @Query('all') all: string | undefined,
    @Req() request: AuthenticatedRequest,
  ) {
    const includeInactive = all === '1' || all === 'true';
    if (includeInactive) {
      await this.authService.requireAdmin(request);
    }
    const items = await this.questsService.getQuests(includeInactive);
    return { items };
  }

  @Get(':id')
  getQuest(@Param('id') id: string) {
    return this.questsService.getQuestById(id);
  }

  @Post()
  @UseGuards(AdminGuard)
  createQuest(@Body() dto: SaveQuestDto) {
    return this.questsService.createQuest(dto);
  }

  @Put(':id')
  @UseGuards(AdminGuard)
  updateQuest(@Param('id') id: string, @Body() dto: SaveQuestDto) {
    return this.questsService.updateQuest(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  deleteQuest(@Param('id') id: string) {
    return this.questsService.deleteQuest(id);
  }
}
