import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../shared/database/database.service';
import {
  BookingDbRecord,
  BookingStatus,
  SafeUser,
} from '../shared/database/models';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

const MAX_BOOKING_DAYS_AHEAD = 90;

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

@Injectable()
export class BookingsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async createBooking(
    user: SafeUser,
    dto: CreateBookingDto,
  ): Promise<BookingDbRecord> {
    const quest = await this.databaseService.getQuestById(dto.questId);
    if (!quest || !quest.isActive) {
      throw new BadRequestException('Квест недоступен для бронирования');
    }

    if (!isValidCalendarDate(dto.date)) {
      throw new BadRequestException('Указана несуществующая дата');
    }

    const today = formatLocalDate(new Date());
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + MAX_BOOKING_DAYS_AHEAD);
    const maxDateString = formatLocalDate(maxDate);

    if (dto.date < today) {
      throw new BadRequestException(
        'Нельзя забронировать квест на прошедшую дату',
      );
    }
    if (dto.date > maxDateString) {
      throw new BadRequestException(
        `Бронирование доступно не более чем на ${MAX_BOOKING_DAYS_AHEAD} дней вперёд`,
      );
    }

    const digits = dto.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      throw new BadRequestException(
        'Телефон должен содержать от 10 до 15 цифр',
      );
    }

    if (dto.participants > quest.maxParticipants) {
      throw new BadRequestException(
        `Для этого квеста максимум ${quest.maxParticipants} участников в одной команде`,
      );
    }

    const bookings = await this.databaseService.getBookings();
    const duplicate = bookings.some(
      (booking) =>
        booking.userId === user.id &&
        booking.questId === quest.id &&
        booking.date === dto.date &&
        booking.time === dto.time &&
        (booking.status === 'new' || booking.status === 'confirmed'),
    );

    if (duplicate) {
      throw new ConflictException(
        'У вас уже есть активное бронирование этого квеста на выбранные дату и время',
      );
    }

    const comment = dto.comment?.trim();
    const booking: BookingDbRecord = {
      id: randomUUID(),
      userId: user.id,
      questId: quest.id,
      questTitle: quest.title,
      userName: user.name,
      userEmail: user.email,
      date: dto.date,
      time: dto.time,
      participants: dto.participants,
      phone: dto.phone.trim(),
      ...(comment ? { comment } : {}),
      status: 'new',
      total: quest.price * dto.participants,
      createdAt: new Date().toISOString(),
    };

    return this.databaseService.createBooking(booking);
  }

  async getMyBookings(userId: string): Promise<BookingDbRecord[]> {
    const bookings = await this.databaseService.getBookings();
    return bookings
      .filter((booking) => booking.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getAllBookings(): Promise<BookingDbRecord[]> {
    const bookings = await this.databaseService.getBookings();
    return bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async cancelBooking(
    id: string,
    user: SafeUser,
  ): Promise<BookingDbRecord> {
    const booking = await this.databaseService.getBookingById(id);
    if (!booking) {
      throw new NotFoundException('Бронирование не найдено');
    }
    if (booking.userId !== user.id && user.role !== 'admin') {
      throw new ForbiddenException('Можно отменять только свои бронирования');
    }
    if (booking.status !== 'new' && booking.status !== 'confirmed') {
      throw new BadRequestException(
        'Это бронирование уже нельзя отменить: оно отменено или завершено',
      );
    }

    const updated: BookingDbRecord = { ...booking, status: 'cancelled' };
    return this.databaseService.replaceBooking(id, updated);
  }

  async updateStatus(
    id: string,
    dto: UpdateBookingStatusDto,
  ): Promise<BookingDbRecord> {
    const booking = await this.databaseService.getBookingById(id);
    if (!booking) {
      throw new NotFoundException('Бронирование не найдено');
    }

    if (!this.isTransitionAllowed(booking.status, dto.status)) {
      throw new BadRequestException(
        `Нельзя перевести бронирование из статуса «${booking.status}» в «${dto.status}»`,
      );
    }

    const updated: BookingDbRecord = { ...booking, status: dto.status };
    return this.databaseService.replaceBooking(id, updated);
  }

  private isTransitionAllowed(
    from: BookingStatus,
    to: 'confirmed' | 'cancelled' | 'completed',
  ): boolean {
    if (from === 'new') {
      return to === 'confirmed' || to === 'cancelled';
    }
    if (from === 'confirmed') {
      return to === 'completed' || to === 'cancelled';
    }
    return false;
  }
}
