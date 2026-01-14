-- PostgreSQL schema for Airline (generated from ERD)
BEGIN;

-- ENUM types
CREATE TYPE seat_class_enum AS ENUM ('Economy','Business');
CREATE TYPE seat_position_enum AS ENUM ('Window','Aisle','Middle');
CREATE TYPE flight_status_enum AS ENUM ('Scheduled','Delayed','Cancelled');
CREATE TYPE flight_seat_status_enum AS ENUM ('Available','Locked','Booked');
CREATE TYPE booking_status_enum AS ENUM ('Pending','Confirmed','Cancelled');
CREATE TYPE payment_provider_enum AS ENUM ('Stripe','Paypal','VNPAY');
CREATE TYPE payment_status_enum AS ENUM ('Success','Failed','Refunded');

-- MASTER DATA
CREATE TABLE airports (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(10) NOT NULL,
  name TEXT,
  city TEXT,
  country TEXT,
  timezone VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX uq_airports_code ON airports(code);

CREATE TABLE aircrafts (
  id BIGSERIAL PRIMARY KEY,
  model VARCHAR(100) NOT NULL,
  manufacturer VARCHAR(100),
  total_seats INTEGER NOT NULL DEFAULT 0,
  seat_map_config JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE seats (
  id BIGSERIAL PRIMARY KEY,
  aircraft_id BIGINT NOT NULL REFERENCES aircrafts(id) ON DELETE CASCADE,
  seat_number VARCHAR(10) NOT NULL,
  seat_class seat_class_enum NOT NULL DEFAULT 'Economy',
  position seat_position_enum,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT ux_seats_aircraft_seat UNIQUE (aircraft_id, seat_number)
);

-- USERS & BOOKINGS & PAYMENTS
CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(254) NOT NULL,
  password_hash TEXT NOT NULL,
  phone VARCHAR(50),
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX ux_users_email ON users(email);

CREATE TABLE bookings (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  booking_reference VARCHAR(20) NOT NULL,
  total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  status booking_status_enum NOT NULL DEFAULT 'Pending',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX ux_bookings_reference ON bookings(booking_reference);
CREATE INDEX ix_bookings_user ON bookings(user_id);

CREATE TABLE payments (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  provider payment_provider_enum,
  transaction_id VARCHAR(200),
  status payment_status_enum,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ix_payments_booking ON payments(booking_id);

-- FLIGHTS & INVENTORY
CREATE TABLE flights (
  id BIGSERIAL PRIMARY KEY,
  flight_number VARCHAR(30) NOT NULL,
  aircraft_id BIGINT REFERENCES aircrafts(id) ON DELETE RESTRICT,
  origin_airport_id BIGINT REFERENCES airports(id) ON DELETE RESTRICT,
  destination_airport_id BIGINT REFERENCES airports(id) ON DELETE RESTRICT,
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  base_price NUMERIC(12,2) NOT NULL DEFAULT 0,
  status flight_status_enum NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE UNIQUE INDEX ux_flights_number ON flights(flight_number);
CREATE INDEX ix_flights_departure ON flights(departure_time);

CREATE TABLE flight_seats (
  id BIGSERIAL PRIMARY KEY,
  flight_id BIGINT NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
  seat_id BIGINT NOT NULL REFERENCES seats(id) ON DELETE RESTRICT,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  status flight_seat_status_enum NOT NULL DEFAULT 'Available',
  booking_id BIGINT REFERENCES bookings(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT ux_flight_seats_flight_seat UNIQUE (flight_id, seat_id),
  CONSTRAINT chk_version_positive CHECK (version > 0)
);
CREATE INDEX ix_flight_seats_flight ON flight_seats(flight_id);
CREATE INDEX ix_flight_seats_status ON flight_seats(status);

-- TICKETS
CREATE TABLE tickets (
  id BIGSERIAL PRIMARY KEY,
  booking_id BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  flight_seat_id BIGINT NOT NULL UNIQUE REFERENCES flight_seats(id) ON DELETE RESTRICT,
  passenger_name TEXT NOT NULL,
  passenger_dob DATE,
  passport_number VARCHAR(100),
  eticket_number VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX ix_tickets_booking ON tickets(booking_id);

-- Trigger to increment version for optimistic locking on flight_seats
CREATE OR REPLACE FUNCTION flight_seats_increment_version()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.version := OLD.version + 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_flight_seats_inc_version
BEFORE UPDATE ON flight_seats
FOR EACH ROW
EXECUTE FUNCTION flight_seats_increment_version();

COMMIT;
