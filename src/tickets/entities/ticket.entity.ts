import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';
import { FlightSeat } from '../../flight_seats/entities/flight_seat.entity';

@Entity('tickets')
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  booking_id: number;

  @ManyToOne(() => Booking, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ unique: true })
  flight_seat_id: number;

  @ManyToOne(() => FlightSeat, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'flight_seat_id' })
  flight_seat: FlightSeat;

  @Column({ type: 'text' })
  passenger_name: string;

  @Column({ type: 'date', nullable: true })
  passenger_dob: Date;

  @Column({ nullable: true, length: 100 })
  passport_number: string;

  @Column({ nullable: true, length: 100 })
  eticket_number: string;

  @CreateDateColumn()
  created_at: Date;
}
