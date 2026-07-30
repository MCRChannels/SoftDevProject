import { Module } from '@nestjs/common';
import { AccidentsModule } from './accidents/accidents.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PetsModule } from './pets/pets.module';

@Module({
  imports: [PetsModule, AccidentsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

