import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Aircraft } from '../../aircrafts/entities/aircraft.entity';
import { Airport } from '../../airports/entities/airport.entity';

export enum FlightStatus {
  SCHEDULED = 'Scheduled',
  DELAYED = 'Delayed',
  CANCELLED = 'Cancelled',
}

@Entity('flights')
export class Flight {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 30 })
  flight_number: string;

  @Column()
  aircraft_id: number;

  @ManyToOne(() => Aircraft, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'aircraft_id' })
  aircraft: Aircraft;

  @Column()
  origin_airport_id: number;

  @ManyToOne(() => Airport, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'origin_airport_id' })
  origin_airport: Airport;

  @Column()
  destination_airport_id: number;

  @ManyToOne(() => Airport, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'destination_airport_id' })
  destination_airport: Airport;

  @Column()
  departure_time: Date;

  @Column()
  arrival_time: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  base_price: number;

  @Column({
    type: 'enum',
    enum: FlightStatus,
    default: FlightStatus.SCHEDULED,
  })
  status: FlightStatus;

  @CreateDateColumn()
  created_at: Date;
}
