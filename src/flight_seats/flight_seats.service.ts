import { Injectable } from '@nestjs/common';
import { CreateFlightSeatDto } from './dto/create-flight_seat.dto';
import { UpdateFlightSeatDto } from './dto/update-flight_seat.dto';

@Injectable()
export class FlightSeatsService {
  create(createFlightSeatDto: CreateFlightSeatDto) {
    return 'This action adds a new flightSeat';
  }

  findAll() {
    return `This action returns all flightSeats`;
  }

  findOne(id: number) {
    return `This action returns a #${id} flightSeat`;
  }

  update(id: number, updateFlightSeatDto: UpdateFlightSeatDto) {
    return `This action updates a #${id} flightSeat`;
  }

  remove(id: number) {
    return `This action removes a #${id} flightSeat`;
  }
}
