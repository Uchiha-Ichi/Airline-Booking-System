import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Aircraft } from '../../aircrafts/entities/aircraft.entity';

export enum SeatClass {
  ECONOMY = 'Economy',
  BUSINESS = 'Business',
}

export enum SeatPosition {
  WINDOW = 'Window',
  AISLE = 'Aisle',
  MIDDLE = 'Middle',
}

@Entity('seats')
export class Seat {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  aircraft_id: number;

  @ManyToOne(() => Aircraft, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'aircraft_id' })
  aircraft: Aircraft;

  @Column({ length: 10 })
  seat_number: string;

  @Column({
    type: 'enum',
    enum: SeatClass,
    default: SeatClass.ECONOMY,
  })
  seat_class: SeatClass;

  @Column({
    type: 'enum',
    enum: SeatPosition,
    nullable: true,
  })
  position: SeatPosition;

  @CreateDateColumn()
  created_at: Date;
}
