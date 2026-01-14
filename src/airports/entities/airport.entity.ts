import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('airports')
export class Airport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 10 })
  code: string;

  @Column({ type: 'text', nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  city: string;

  @Column({ type: 'text', nullable: true })
  country: string;

  @Column({ nullable: true, length: 100 })
  timezone: string;

  @CreateDateColumn()
  created_at: Date;
}
