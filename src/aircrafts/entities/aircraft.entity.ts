import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('aircrafts')
export class Aircraft {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  model: string;

  @Column({ nullable: true, length: 100 })
  manufacturer: string;

  @Column({ default: 0 })
  total_seats: number;

  @Column({ type: 'jsonb', nullable: true })
  seat_map_config: any;

  @CreateDateColumn()
  created_at: Date;
}
