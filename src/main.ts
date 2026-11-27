import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Every route starts with /api/v1 (versioned API, as designed in Lab 05).
  app.setGlobalPrefix('api/v1');
  app.enableCors();

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  Logger.log(
    `TindaTrack API running on http://localhost:${port}/api/v1`,
    'Bootstrap',
  );
}
await bootstrap();
