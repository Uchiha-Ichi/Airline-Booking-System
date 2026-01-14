import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlightSeatsService } from './flight_seats.service';
import { FlightSeatsController } from './flight_seats.controller';
import { FlightSeat } from './entities/flight_seat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FlightSeat])],
  controllers: [FlightSeatsController],
  providers: [FlightSeatsService],
})
export class FlightSeatsModule {}
