import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TicketsModule } from './tickets/tickets.module';
import { FlightSeatsModule } from './flight_seats/flight_seats.module';
import { PaymentsModule } from './payments/payments.module';
import { FlightsModule } from './flights/flights.module';
import { SeatsModule } from './seats/seats.module';
import { AircraftsModule } from './aircrafts/aircrafts.module';
import { AirportsModule } from './airports/airports.module';
import { AuthModule } from './auth/auth.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'password'),
        database: configService.get('DB_DATABASE', 'airline'),
        entities: [],
        synchronize: configService.get('NODE_ENV') !== 'production',
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule, BookingsModule, AirportsModule, AircraftsModule, SeatsModule, FlightsModule, PaymentsModule, FlightSeatsModule, TicketsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
