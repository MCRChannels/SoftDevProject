import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Setup Swagger OpenAPI document
  const config = new DocumentBuilder()
    .setTitle('Accident Statistics API')
    .setDescription(
      'NestJS API คำนวณสถิติการเกิดอุบัติเหตุตามเทศกาล อ้างอิงจาก Database/is2019.xlsx',
    )
    .setVersion('1.0')
    .addTag('Accident Statistics', 'คำนวณและดึงสถิติอุบัติเหตุ/บาดเจ็บ/เสียชีวิต')
    .addTag('Black Spot Detection', 'ระบบวิเคราะห์และจัดอันดับจุดเสี่ยงอุบัติเหตุ')
    .addTag('pets', 'Operations related to pets')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  // Auto-generate openapi.json in the project root
  fs.writeFileSync(
    path.join(process.cwd(), 'openapi.json'),
    JSON.stringify(document, null, 2),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger UI Documentation is available at: http://localhost:${port}/docs`);
}
void bootstrap();
