import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ValidationError } from 'class-validator';
import * as express from 'express';
import { join } from 'node:path';
import { AppModule } from './app.module';

function collectValidationMessages(
  errors: ValidationError[],
  messages: string[] = [],
): string[] {
  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }
    if (error.children?.length) {
      collectValidationMessages(error.children, messages);
    }
  }
  return messages;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const messages = collectValidationMessages(errors);
        return new BadRequestException(
          messages.length > 0 ? messages : ['Некорректные данные'],
        );
      },
    }),
  );

  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:4200').split(','),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  const frontendPath = join(
    __dirname,
    '..',
    '..',
    'Angular',
    'dist',
    'Angular',
    'browser',
  );

  app.use(express.static(frontendPath));
  app.use(
    (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api') &&
        !req.path.includes('.')
      ) {
        return res.sendFile(join(frontendPath, 'index.html'));
      }
      next();
    },
  );

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`Server is running on http://0.0.0.0:${port}`);
}

void bootstrap();
