import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Booking } from '../../bookings/entities/booking.entity';

export enum PaymentProvider {
  STRIPE = 'Stripe',
  PAYPAL = 'Paypal',
  VNPAY = 'VNPAY',
}

export enum PaymentStatus {
  SUCCESS = 'Success',
  FAILED = 'Failed',
  REFUNDED = 'Refunded',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  booking_id: number;

  @ManyToOne(() => Booking, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'booking_id' })
  booking: Booking;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
    nullable: true,
  })
  provider: PaymentProvider;

  @Column({ nullable: true, length: 200 })
  transaction_id: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    nullable: true,
  })
  status: PaymentStatus;

  @Column({ nullable: true })
  paid_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
