import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { SafeUser } from '../shared/database/models';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @UseGuards(AuthGuard)
  createBooking(
    @CurrentUser() user: SafeUser,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.createBooking(user, dto);
  }

  @Get('my')
  @UseGuards(AuthGuard)
  getMyBookings(@CurrentUser() user: SafeUser) {
    return this.bookingsService.getMyBookings(user.id);
  }

  @Patch(':id/cancel')
  @UseGuards(AuthGuard)
  cancelBooking(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.bookingsService.cancelBooking(id, user);
  }

  @Get()
  @UseGuards(AdminGuard)
  getAllBookings() {
    return this.bookingsService.getAllBookings();
  }

  @Patch(':id/status')
  @UseGuards(AdminGuard)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
  ) {
    return this.bookingsService.updateStatus(id, dto);
  }
}
