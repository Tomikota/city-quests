import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { DatabaseService } from '../shared/database/database.service';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get('stats')
  async getStats() {
    const [users, quests, bookings] = await Promise.all([
      this.databaseService.getUsers(),
      this.databaseService.getQuests(),
      this.databaseService.getBookings(),
    ]);

    const activeBookings = bookings.filter(
      (booking) => booking.status === 'new' || booking.status === 'confirmed',
    );
    const revenue = bookings
      .filter(
        (booking) =>
          booking.status === 'confirmed' || booking.status === 'completed',
      )
      .reduce((sum, booking) => sum + booking.total, 0);

    const byQuest = new Map<string, { title: string; bookings: number }>();
    for (const booking of bookings) {
      if (booking.status === 'cancelled') {
        continue;
      }
      const current = byQuest.get(booking.questId);
      if (current) {
        current.bookings += 1;
      } else {
        byQuest.set(booking.questId, {
          title: booking.questTitle,
          bookings: 1,
        });
      }
    }

    const popularQuests = [...byQuest.values()]
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 5);

    return {
      users: users.length,
      quests: quests.length,
      activeQuests: quests.filter((quest) => quest.isActive).length,
      bookings: bookings.length,
      activeBookings: activeBookings.length,
      completedBookings: bookings.filter(
        (booking) => booking.status === 'completed',
      ).length,
      revenue,
      popularQuests,
    };
  }
}
