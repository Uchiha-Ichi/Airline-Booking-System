import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { FlightSeatsService } from './flight_seats.service';
import { CreateFlightSeatDto } from './dto/create-flight_seat.dto';
import { UpdateFlightSeatDto } from './dto/update-flight_seat.dto';

@Controller('flight-seats')
export class FlightSeatsController {
  constructor(private readonly flightSeatsService: FlightSeatsService) {}

  @Post()
  create(@Body() createFlightSeatDto: CreateFlightSeatDto) {
    return this.flightSeatsService.create(createFlightSeatDto);
  }

  @Get()
  findAll() {
    return this.flightSeatsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.flightSeatsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFlightSeatDto: UpdateFlightSeatDto) {
    return this.flightSeatsService.update(+id, updateFlightSeatDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.flightSeatsService.remove(+id);
  }
}
