import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { BOOKING_TIME_SLOTS } from '../../shared/database/models';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateBookingDto {
  @IsString({ message: 'Не выбран квест' })
  @IsNotEmpty({ message: 'Не выбран квест' })
  questId!: string;

  @IsString({ message: 'Укажите дату' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Некорректный формат даты' })
  date!: string;

  @IsIn(BOOKING_TIME_SLOTS, {
    message: 'Выберите время из доступных интервалов (09:00–20:00)',
  })
  time!: string;

  @Type(() => Number)
  @IsInt({ message: 'Количество участников должно быть целым числом' })
  @Min(1, { message: 'Минимум 1 участник' })
  @Max(30, { message: 'Максимум 30 участников' })
  participants!: number;

  @Transform(trim)
  @IsString({ message: 'Укажите телефон для связи' })
  @Matches(/^\+?[0-9][0-9\s\-()]{9,17}$/, {
    message: 'Укажите корректный телефон, например +7 999 123-45-67',
  })
  phone!: string;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Комментарий должен быть текстом' })
  @MaxLength(500, { message: 'Комментарий не должен превышать 500 символов' })
  comment?: string;
}

export class UpdateBookingStatusDto {
  @IsIn(['confirmed', 'cancelled', 'completed'], {
    message: 'Недопустимый статус бронирования',
  })
  status!: 'confirmed' | 'cancelled' | 'completed';
}
