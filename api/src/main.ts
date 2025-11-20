import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { envConfig } from './infra/env/envConfig';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const corsOrigins =
    envConfig.app.corsOrigin === '*'
      ? true
      : envConfig.app.corsOrigin.split(',').map((o) => o.trim());

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
    exposedHeaders: 'Authorization',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Halon Finance API')
    .setDescription(
      'API para gestão de títulos a pagar/receber, parcelas, pagamentos e anexos',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(envConfig.app.port);
}
void bootstrap();
