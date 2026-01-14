import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AircraftsService } from './aircrafts.service';
import { AircraftsController } from './aircrafts.controller';
import { Aircraft } from './entities/aircraft.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Aircraft])],
  controllers: [AircraftsController],
  providers: [AircraftsService],
})
export class AircraftsModule {}
