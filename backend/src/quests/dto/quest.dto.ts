import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  QUEST_CATEGORIES,
  QUEST_DIFFICULTIES,
} from '../../shared/database/models';
import type {
  QuestCategory,
  QuestDifficulty,
} from '../../shared/database/models';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class SaveQuestDto {
  @Transform(trim)
  @IsString({ message: 'Укажите название квеста' })
  @MinLength(3, { message: 'Название должно содержать минимум 3 символа' })
  @MaxLength(80, { message: 'Название не должно превышать 80 символов' })
  title!: string;

  @IsIn(QUEST_CATEGORIES, { message: 'Выберите категорию из списка' })
  category!: QuestCategory;

  @IsIn(QUEST_DIFFICULTIES, { message: 'Выберите сложность из списка' })
  difficulty!: QuestDifficulty;

  @Type(() => Number)
  @IsInt({ message: 'Длительность должна быть целым числом минут' })
  @Min(30, { message: 'Длительность должна быть не менее 30 минут' })
  @Max(600, { message: 'Длительность не должна превышать 600 минут' })
  durationMin!: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 1 },
    { message: 'Дистанция должна быть числом (не более одного знака после запятой)' },
  )
  @Min(0.5, { message: 'Дистанция должна быть не менее 0,5 км' })
  @Max(100, { message: 'Дистанция не должна превышать 100 км' })
  distanceKm!: number;

  @Type(() => Number)
  @IsInt({ message: 'Цена должна быть целым числом рублей' })
  @Min(0, { message: 'Цена не может быть отрицательной' })
  @Max(100000, { message: 'Цена не должна превышать 100 000 рублей' })
  price!: number;

  @Type(() => Number)
  @IsInt({ message: 'Возрастное ограничение должно быть целым числом' })
  @Min(0, { message: 'Возрастное ограничение не может быть отрицательным' })
  @Max(18, { message: 'Возрастное ограничение не может превышать 18 лет' })
  ageLimit!: number;

  @Type(() => Number)
  @IsInt({ message: 'Максимум участников должен быть целым числом' })
  @Min(1, { message: 'В команде должен быть хотя бы один участник' })
  @Max(30, { message: 'В команде не может быть больше 30 участников' })
  maxParticipants!: number;

  @Transform(trim)
  @IsString({ message: 'Укажите краткое описание' })
  @MinLength(10, { message: 'Краткое описание должно содержать минимум 10 символов' })
  @MaxLength(220, { message: 'Краткое описание не должно превышать 220 символов' })
  shortDesc!: string;

  @Transform(trim)
  @IsString({ message: 'Укажите полное описание' })
  @MinLength(30, { message: 'Полное описание должно содержать минимум 30 символов' })
  @MaxLength(4000, { message: 'Полное описание не должно превышать 4000 символов' })
  description!: string;

  @Transform(trim)
  @IsString({ message: 'Укажите место сбора' })
  @MinLength(3, { message: 'Место сбора должно содержать минимум 3 символа' })
  @MaxLength(200, { message: 'Место сбора не должно превышать 200 символов' })
  meetingPoint!: string;

  @IsArray({ message: 'Маршрут должен быть списком этапов' })
  @ArrayMinSize(2, { message: 'Добавьте минимум 2 этапа маршрута' })
  @ArrayMaxSize(12, { message: 'Маршрут не должен содержать больше 12 этапов' })
  @IsString({ each: true, message: 'Каждый этап маршрута должен быть текстом' })
  @MinLength(3, { each: true, message: 'Этап маршрута слишком короткий' })
  @MaxLength(300, { each: true, message: 'Этап маршрута не должен превышать 300 символов' })
  route!: string[];

  @IsArray({ message: 'Список «Что входит» должен быть списком' })
  @ArrayMinSize(1, { message: 'Добавьте хотя бы один пункт в «Что входит»' })
  @ArrayMaxSize(15, { message: 'Список «Что входит» не должен превышать 15 пунктов' })
  @IsString({ each: true, message: 'Каждый пункт должен быть текстом' })
  @MinLength(2, { each: true, message: 'Пункт слишком короткий' })
  @MaxLength(200, { each: true, message: 'Пункт не должен превышать 200 символов' })
  includes!: string[];

  @IsOptional()
  @IsArray({ message: 'Список «Что взять с собой» должен быть списком' })
  @ArrayMaxSize(15, { message: 'Список «Что взять с собой» не должен превышать 15 пунктов' })
  @IsString({ each: true, message: 'Каждый пункт должен быть текстом' })
  @MaxLength(200, { each: true, message: 'Пункт не должен превышать 200 символов' })
  requirements?: string[];

  @IsOptional()
  @IsBoolean({ message: 'Поле «Рекомендуемый» должно быть логическим' })
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'Поле «Активен» должно быть логическим' })
  isActive?: boolean;
}
