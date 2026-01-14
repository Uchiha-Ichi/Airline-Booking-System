import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 254 })
  email: string;

  @Column()
  password_hash: string;

  @Column({ nullable: true, length: 50 })
  phone: string;

  @Column({ nullable: true })
  full_name: string;

  @CreateDateColumn()
  created_at: Date;
}
