// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { DataInterceptor } from './common/interceptors/data.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // 👇 adiciona o interceptor global
  app.useGlobalInterceptors(new DataInterceptor());

  const prisma = app.get(PrismaService);
  await prisma.enableShutdownHooks(app);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`✅ Server rodando em http://localhost:${port}`);
}
bootstrap();
