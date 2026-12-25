import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';
import { FavoritesModule } from './favorites/favorites.module';
import { QuestsModule } from './quests/quests.module';
import { DatabaseModule } from './shared/database/database.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    QuestsModule,
    BookingsModule,
    FavoritesModule,
    AdminModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
