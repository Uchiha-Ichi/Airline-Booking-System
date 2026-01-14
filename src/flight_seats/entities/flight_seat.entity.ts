import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, Check } from 'typeorm';
import { Flight } from '../../flights/entities/flight.entity';
import { Seat } from '../../seats/entities/seat.entity';
import { Booking } from '../../bookings/entities/booking.entity';

export enum FlightSeatStatus {
  AVAILABLE = 'Available',
  LOCKED = 'Locked',
  BOOKED = 'Booked',
}

@Entity('flight_seats')
@Check(`"version" > 0`)
export class FlightSeat {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  flight_id: number;

  @ManyToOne(() => Flight, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'flight_id' })
  flight: Flight;

  @Column()
  seat_id: number;

  @ManyToOne(() => Seat, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'seat_id' })
  seat: Seat;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({
    type: 'enum',
    enum: FlightSeatStatus,
    default: FlightSeatStatus.AVAILABLE,
  })
  status: FlightSeatStatus;

  @Column({ nullable: true })
  booking_id: number;

  @ManyToOne(() => Booking, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ default: 1 })
  version: number;

  @CreateDateColumn()
  created_at: Date;
}
