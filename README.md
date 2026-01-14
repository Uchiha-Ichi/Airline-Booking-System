# Airline Booking System - Backend

Hệ thống đặt vé máy bay với backend API được xây dựng bằng NestJS.

## 📋 Tổng quan

Dự án này là hệ thống đặt vé máy bay hoàn chỉnh bao gồm:
- Quản lý người dùng và xác thực (JWT + Refresh Token)
- Quản lý sân bay, máy bay, ghế ngồi
- Quản lý chuyến bay và chỗ ngồi
- Đặt vé và thanh toán
- API documentation với Swagger

## 🛠 Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL với TypeORM
- **Authentication**: JWT + Passport
- **Cache**: Redis (đang dùng in-memory tạm thời)
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Package Manager**: pnpm

## 📁 Cấu trúc Database

### Các bảng chính:
- `users` - Thông tin người dùng
- `airports` - Danh sách sân bay
- `aircrafts` - Thông tin máy bay
- `seats` - Ghế ngồi trên máy bay
- `flights` - Chuyến bay
- `flight_seats` - Ghế ngồi có sẵn cho từng chuyến bay
- `bookings` - Đơn đặt vé
- `payments` - Thanh toán
- `tickets` - Vé đã phát hành

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống:
- Node.js >= 18
- PostgreSQL >= 12
- Redis (tùy chọn, hiện tại dùng in-memory)

### Cài đặt:

```bash
# Clone repository
git clone <repository-url>
cd airline/Backend

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env

# Cập nhật cấu hình database trong .env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=airline_db
JWT_SECRET=your-secret-key
```

### Chạy database:
```bash
# Import schema
psql -U your_username -d airline_db -f db/schema.sql
```

### Chạy ứng dụng:

```bash
# Development
pnpm run start:dev

# Production
pnpm run build
pnpm run start:prod
```

Server sẽ chạy tại: http://localhost:3000

## 📚 API Documentation

Swagger UI: http://localhost:3000/api

### Authentication Endpoints:
- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - Đăng xuất

### Các API chính:
- `/users` - Quản lý người dùng
- `/airports` - Quản lý sân bay
- `/aircrafts` - Quản lý máy bay
- `/seats` - Quản lý ghế ngồi
- `/flights` - Quản lý chuyến bay
- `/bookings` - Quản lý đặt vé
- `/payments` - Quản lý thanh toán
- `/tickets` - Quản lý vé

## 🔄 Hướng dẫn chi tiết - Từ kết nối Database

### Bước 1: Chuẩn bị Database PostgreSQL

#### 1.1 Cài đặt PostgreSQL
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# macOS với Homebrew
brew install postgresql
brew services start postgresql

# Windows: Download từ https://www.postgresql.org/download/
```

#### 1.2 Tạo database và user
```bash
# Đăng nhập vào PostgreSQL
sudo -u postgres psql

# Trong PostgreSQL shell:
CREATE DATABASE airline_db;
CREATE USER airline WITH ENCRYPTED PASSWORD '123456';
GRANT ALL PRIVILEGES ON DATABASE airline_db TO airline;
\q
```

#### 1.3 Import schema
```bash
# Import schema từ file
psql -U airline -d airline_db -f db/schema.sql

# Kiểm tra tables đã tạo
psql -U airline -d airline_db -c "\dt"
```

### Bước 2: Cấu hình Environment Variables

#### 2.1 Tạo file .env
```bash
cp .env.example .env
```

#### 2.2 Cập nhật .env với thông tin database
```env
# Application
NODE_ENV=development
PORT=3000
APP_NAME=Airline

# Database PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=airline
DB_PASSWORD=123456
DB_DATABASE=airline_db
DB_SYNCHRONIZE=true
DB_LOGGING=true

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Bước 3: Cài đặt Dependencies

#### 3.1 Cài đặt packages cơ bản
```bash
pnpm install
```

#### 3.2 Cài đặt TypeORM và PostgreSQL
```bash
pnpm add @nestjs/typeorm typeorm pg
pnpm add -D @types/pg
```

#### 3.3 Cài đặt Authentication packages
```bash
pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt bcryptjs
pnpm add -D @types/bcryptjs @types/passport-jwt
```

#### 3.4 Cài đặt Validation và Documentation
```bash
pnpm add class-validator class-transformer @nestjs/swagger
```

### Bước 4: Cấu hình Database Connection

#### 4.1 Cập nhật app.module.ts
```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    // ConfigModule để load environment variables từ .env file
    // isGlobal: true để config có thể dùng ở mọi nơi trong app
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    
    // TypeOrmModule.forRootAsync để cấu hình database connection
    // Sử dụng async factory pattern để inject ConfigService
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule], // Import để có thể inject ConfigService
      useFactory: (configService: ConfigService) => ({
        type: 'postgres', // Loại database
        host: configService.get('DB_HOST', 'localhost'), // Host database
        port: configService.get('DB_PORT', 5432), // Port database
        username: configService.get('DB_USERNAME', 'postgres'), // Username
        password: configService.get('DB_PASSWORD', 'password'), // Password
        database: configService.get('DB_DATABASE', 'airline'), // Tên database
        entities: [], // Để trống vì dùng autoLoadEntities
        synchronize: configService.get('NODE_ENV') !== 'production', // Tự tạo bảng trong dev
        autoLoadEntities: true, // Tự động load entities từ modules
        logging: configService.get('DB_LOGGING', false), // Log queries
      }),
      inject: [ConfigService], // Inject dependencies
    }),
    // ... other modules sẽ được import ở đây
  ],
})
export class AppModule {}
```

#### 4.2 Test kết nối database
```bash
pnpm run start:dev
```
Nếu thành công, bạn sẽ thấy log:
```
[Nest] TypeOrmCoreModule dependencies initialized +Xms
```

### Bước 5: Tạo TypeORM Entities

#### 5.1 Tạo entity cho User
```typescript
// src/users/entities/user.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

// @Entity('users'): Map class này với table 'users' trong database
@Entity('users')
export class User {
  // @PrimaryGeneratedColumn(): Tự động tạo ID primary key (BIGSERIAL trong Postgres)
  @PrimaryGeneratedColumn()
  id: number;

  // @Column({ unique: true, length: 254 }): Cột email, unique, max 254 ký tự
  @Column({ unique: true, length: 254 })
  email: string;

  // @Column(): Cột password_hash, kiểu TEXT mặc định
  @Column()
  password_hash: string;

  // @Column({ nullable: true, length: 50 }): Cột phone, có thể null, max 50 ký tự
  @Column({ nullable: true, length: 50 })
  phone: string;

  // @Column({ nullable: true }): Cột full_name, có thể null, kiểu TEXT
  @Column({ nullable: true })
  full_name: string;

  // @CreateDateColumn(): Tự động set giá trị là thời gian tạo record
  @CreateDateColumn()
  created_at: Date;
}
```

#### 5.2 Tạo entities cho các bảng khác
Tương tự tạo entities cho: Airport, Aircraft, Seat, Flight, Booking, Payment, Ticket, FlightSeat

#### 5.3 Quan trọng: Relations giữa entities
```typescript
// src/seats/entities/seat.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Aircraft } from '../../aircrafts/entities/aircraft.entity';

// Định nghĩa enums cho database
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

  // Foreign key column: lưu ID của aircraft
  @Column()
  aircraft_id: number;

  // @ManyToOne: Quan hệ nhiều-1 với Aircraft
  // { onDelete: 'CASCADE' }: Khi xóa aircraft, xóa luôn seats
  @ManyToOne(() => Aircraft, { onDelete: 'CASCADE' })
  // @JoinColumn: Chỉ định tên cột foreign key
  @JoinColumn({ name: 'aircraft_id' })
  aircraft: Aircraft; // Property để access related Aircraft object

  @Column({ length: 10 })
  seat_number: string;

  // @Column với enum: ràng buộc giá trị chỉ trong SeatClass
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
```

### Bước 6: Tạo Modules và Services

#### 6.1 Tạo UsersModule
```typescript
// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

#### 6.2 Implement UsersService với CRUD operations
```typescript
// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

// @Injectable(): Đánh dấu class này là provider có thể inject
@Injectable()
export class UsersService {
  // Inject User repository từ TypeORM
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // Lấy tất cả users
  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  // Lấy user theo ID
  findOne(id: number): Promise<User> {
    return this.usersRepository.findOne({ where: { id } });
  }

  // Tạo user mới
  async create(userData: Partial<User>): Promise<User> {
    // Tạo instance User từ data
    const user = this.usersRepository.create(userData);
    // Lưu vào database
    return this.usersRepository.save(user);
  }

  // Cập nhật user
  async update(id: number, userData: Partial<User>): Promise<User> {
    // Update data trong database
    await this.usersRepository.update(id, userData);
    // Trả về user đã update
    return this.findOne(id);
  }

  // Xóa user
  async remove(id: number): Promise<void> {
    await this.usersRepository.delete(id);
  }
}
```

#### 6.3 Tạo UsersController
```typescript
// src/users/users.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

// @Controller('users'): Tạo REST endpoints với prefix '/users'
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // POST /users: Tạo user mới
  @Post()
  create(@Body() createUserDto: Partial<User>) {
    return this.usersService.create(createUserDto);
  }

  // GET /users: Lấy tất cả users
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  // GET /users/:id: Lấy user theo ID
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id); // +id: convert string to number
  }

  // PATCH /users/:id: Cập nhật user
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: Partial<User>) {
    return this.usersService.update(+id, updateUserDto);
  }

  // DELETE /users/:id: Xóa user
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
```

#### 6.4 Lặp lại cho các modules khác
Tạo tương tự cho AirportsModule, AircraftsModule, FlightsModule, BookingsModule, etc.

### Bước 7: Implement Authentication

#### 7.1 Tạo AuthModule
```typescript
// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

#### 7.2 Implement AuthService
```typescript
// src/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService, // Service để tạo và verify JWT
    private configService: ConfigService, // Service để lấy config
  ) {}

  // Validate user credentials (dùng cho LocalStrategy)
  async validateUser(email: string, password: string): Promise<any> {
    // Tìm user theo email
    const user = await this.usersRepository.findOne({ where: { email } });
    // So sánh password với hash trong database
    if (user && await bcrypt.compare(password, user.password_hash)) {
      // Trả về user info (loại bỏ password_hash)
      const { password_hash, ...result } = user;
      return result;
    }
    return null; // Validation failed
  }

  // Tạo JWT tokens cho user đã authenticate
  async login(user: any) {
    // Payload cho JWT: email và user ID
    const payload = { email: user.email, sub: user.id };
    
    // Tạo access token (short-lived: 15 phút)
    const accessToken = this.jwtService.sign(payload);
    
    // Tạo refresh token (long-lived: 7 ngày)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '7d',
    });

    // TODO: Lưu refresh token vào Redis/database
    // Hiện tại dùng in-memory Map

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  // Đăng ký user mới
  async register(email: string, password: string, fullName?: string, phone?: string) {
    // Kiểm tra email đã tồn tại
    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    // Hash password với salt rounds = 10
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Tạo user mới
    const user = this.usersRepository.create({
      email,
      password_hash: hashedPassword,
      full_name: fullName,
      phone,
    });
    
    // Lưu vào database
    await this.usersRepository.save(user);

    // Tự động login sau khi register
    return this.login(user);
  }
}
```

#### 7.3 Tạo Strategies
```typescript
// src/auth/strategies/local.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';

// LocalStrategy: Xử lý authentication với username/password
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    // Gọi constructor của Strategy với config
    super({
      usernameField: 'email', // Sử dụng 'email' thay vì 'username'
    });
  }

  // Method validate được gọi khi user submit login form
  async validate(email: string, password: string): Promise<any> {
    // Gọi AuthService để validate credentials
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException(); // Throw exception nếu invalid
    }
    return user; // Trả về user info cho Passport
  }
}

// src/auth/strategies/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

// JwtStrategy: Xử lý JWT token validation
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      // Extract JWT từ Authorization header: "Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Từ chối token hết hạn
      secretOrKey: configService.get<string>('JWT_SECRET') || 'default-secret',
    });
  }

  // Method validate được gọi khi JWT valid
  async validate(payload: any) {
    // Payload chứa data từ JWT token
    // Trả về user info để lưu vào request.user
    return { userId: payload.sub, email: payload.email };
  }
}
```

#### 7.4 Tạo Guards
```typescript
// src/auth/guards/local-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// LocalAuthGuard: Bảo vệ login endpoint
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  // Extends AuthGuard với strategy 'local'
  // Validate username/password trong login request
}

// src/auth/guards/jwt-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// JwtAuthGuard: Bảo vệ routes yêu cầu authentication
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Extends AuthGuard với strategy 'jwt'
  // Tự động validate JWT token trong request
  // Nếu valid: request.user chứa user info
  // Nếu invalid: throw UnauthorizedException
}
```

#### 7.5 Tạo AuthController
```typescript
// src/auth/auth.controller.ts
import { Controller, Request, Post, UseGuards, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

// AuthController: Xử lý authentication endpoints
@Controller('auth') // Route prefix: /auth
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST /auth/login - Đăng nhập
  @UseGuards(LocalAuthGuard) // Sử dụng LocalAuthGuard để validate credentials
  @Post('login')
  @HttpCode(HttpStatus.OK) // Trả về 200 thay vì 201
  async login(@Request() req) {
    // req.user được set bởi LocalAuthGuard sau khi validate thành công
    return this.authService.login(req.user);
  }

  // POST /auth/register - Đăng ký user mới
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    // @Body() extract JSON body từ request
    return this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.fullName,
      registerDto.phone,
    );
  }
}
```

### Bước 8: Thêm Validation và Global Pipes

#### 8.1 Cập nhật main.ts
```typescript
// src/main.ts - Entry point của ứng dụng
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  // Tạo NestJS application instance
  const app = await NestFactory.create(AppModule);
  
  // Global validation pipe - tự động validate DTOs
  app.useGlobalPipes(new ValidationPipe());

  // Cấu hình Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Airline API')
    .setDescription('API documentation for Airline booking system')
    .setVersion('1.0')
    .addBearerAuth( // Thêm JWT authentication cho Swagger
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();
  
  // Tạo Swagger document và setup route /api
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Start server trên port từ env hoặc 3000
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`Swagger documentation: http://localhost:${process.env.PORT ?? 3000}/api`);
}
bootstrap();
```

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`Swagger documentation: http://localhost:${process.env.PORT ?? 3000}/api`);
}
bootstrap();
```

#### 8.2 Tạo DTOs với validation
```typescript
// src/auth/dto/register.dto.ts
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

// RegisterDto: Data Transfer Object cho user registration
export class RegisterDto {
  @IsEmail() // Validate email format
  email: string;

  @IsNotEmpty() // Không được để trống
  @MinLength(6) // Tối thiểu 6 ký tự
  password: string;

  @IsOptional() // Trường optional
  @IsString() // Phải là string nếu có
  fullName?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

// src/auth/dto/login.dto.ts
import { IsEmail, IsNotEmpty } from 'class-validator';

// LoginDto: DTO cho login request
export class LoginDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;
}
```
```

### Bước 9: Test và Debug

#### 9.1 Chạy ứng dụng
```bash
pnpm run start:dev
```

#### 9.2 Test API với Swagger
1. Mở http://localhost:3000/api
2. Test đăng ký user mới
3. Test đăng nhập
4. Test các CRUD endpoints với JWT token

#### 9.3 Kiểm tra database
```bash
# Kiểm tra data
psql -U airline -d airline_db -c "SELECT * FROM users;"

# Kiểm tra tất cả tables
psql -U airline -d airline_db -c "\dt"
```

### Bước 10: Troubleshooting thường gặp

#### Lỗi kết nối database:
- Kiểm tra PostgreSQL đang chạy: `sudo systemctl status postgresql`
- Kiểm tra thông tin kết nối trong .env
- Kiểm tra user permissions

#### Lỗi JWT:
- Đảm bảo JWT_SECRET được set trong .env
- Kiểm tra token format trong Authorization header

#### Lỗi validation:
- Đảm bảo DTOs có decorators đúng
- Kiểm tra request body format

#### Lỗi TypeORM:
- Kiểm tra entities có @Entity() decorator
- Đảm bảo relations được config đúng
- Kiểm tra synchronize setting

## 🚀 Các bước tiếp theo

### Bước 11: Implement Business Logic

#### 11.1 Flight Search Service
```typescript
// src/flights/flights.service.ts - Thêm method search
async searchFlights(searchDto: SearchFlightDto): Promise<Flight[]> {
  const { origin, destination, departureDate, returnDate } = searchDto;
  
  // Sử dụng QueryBuilder để tạo query phức tạp với JOIN
  const query = this.flightsRepository
    .createQueryBuilder('flight') // Alias 'flight' cho table flights
    .leftJoinAndSelect('flight.origin_airport', 'origin') // JOIN với origin airport
    .leftJoinAndSelect('flight.destination_airport', 'destination') // JOIN với destination airport
    .where('flight.origin_airport_id = :originId', { originId: origin }) // Filter theo origin
    .andWhere('flight.destination_airport_id = :destinationId', { destinationId: destination }) // Filter theo destination
    .andWhere('DATE(flight.departure_time) = :departureDate', { departureDate }); // Filter theo ngày

  return query.getMany(); // Thực thi query và trả về array flights
}
```

#### 11.2 Booking Service với Transaction
```typescript
// src/bookings/bookings.service.ts
async createBooking(createBookingDto: CreateBookingDto): Promise<Booking> {
  // Tạo QueryRunner để quản lý transaction
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // 1. Tạo booking record
    const booking = await queryRunner.manager.save(Booking, bookingData);
    
    // 2. Lock flight seats để tránh race condition
    // 3. Tạo tickets cho từng passenger
    // 4. Tạo payment record
    
    // Commit transaction nếu tất cả thành công
    await queryRunner.commitTransaction();
    return booking;
  } catch (error) {
    // Rollback nếu có lỗi xảy ra
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    // Luôn release connection
    await queryRunner.release();
  }
}
```
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}
```

### Bước 12: Add Middleware và Interceptors

#### 12.1 Logging Middleware
```typescript
// src/common/middleware/logging.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

// LoggingMiddleware: Log tất cả incoming requests
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Log HTTP method và URL của request
    console.log(`${req.method} ${req.originalUrl}`);
    next(); // Chuyển tiếp request đến handler tiếp theo
  }
}
```

#### 12.2 Response Interceptor
```typescript
// src/common/interceptors/response.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// ResponseInterceptor: Chuẩn hóa format response
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // next.handle() trả về Observable chứa response data
    return next.handle().pipe(
      // Transform response data thành format chuẩn
      map(data => ({
        success: true, // Flag thành công
        data, // Dữ liệu response
        timestamp: new Date().toISOString(), // Timestamp
      })),
    );
  }
}
```
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
```

### Bước 13: Error Handling

#### 13.1 Global Exception Filter
```typescript
// src/common/filters/all-exceptions.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

// AllExceptionsFilter: Xử lý tất cả exceptions chưa được handle
@Catch() // @Catch() bắt tất cả exception types
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // Switch context sang HTTP
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Xác định HTTP status code
    const status = exception instanceof HttpException 
      ? exception.getStatus() // Nếu là HttpException, lấy status từ nó
      : HttpStatus.INTERNAL_SERVER_ERROR; // Mặc định 500

    // Trả về response chuẩn với error info
    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url, // URL gây ra error
      message: exception instanceof HttpException ? exception.message : 'Internal server error',
    });
  }
}
```

### Bước 14: Testing

#### 14.1 Unit Tests
```typescript
// src/users/users.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';

// Test suite cho UsersService
describe('UsersService', () => {
  let service: UsersService;

  // Setup test module trước mỗi test
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService, // Service cần test
        {
          // Mock TypeORM repository
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(), // Mock các methods của repository
            findOne: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    // Lấy instance của service từ test module
    service = module.get<UsersService>(UsersService);
  });

  // Basic test: kiểm tra service được tạo thành công
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

#### 14.2 E2E Tests
```typescript
// test/auth.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

// E2E test suite cho Authentication endpoints
describe('Auth (e2e)', () => {
  let app: INestApplication;

  // Setup full application trước mỗi test
  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule], // Import toàn bộ app module
    }).compile();

    // Tạo NestJS application instance
    app = moduleFixture.createNestApplication();
    await app.init(); // Khởi tạo app
  });

  // Test endpoint POST /auth/register
  it('/auth/register (POST)', () => {
    return request(app.getHttpServer()) // Sử dụng supertest để test HTTP
      .post('/auth/register') // Gửi POST request
      .send({ // Request body
        email: 'test@example.com',
        password: 'password123',
      })
      .expect(201); // Expect HTTP 201 Created
  });
});
```

### Bước 15: Production Setup

#### 15.1 Environment Variables cho Production
```env
NODE_ENV=production
PORT=3000
DB_HOST=your-production-db-host
DB_PORT=5432
DB_USERNAME=your-db-user
DB_PASSWORD=your-secure-password
DB_DATABASE=airline_prod
DB_SYNCHRONIZE=false
JWT_SECRET=your-production-jwt-secret
```

#### 15.2 Docker Setup
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

#### 15.3 Health Check Endpoint
```typescript
// src/app.controller.ts
@Get('health')
getHealth() {
  return { status: 'ok', timestamp: new Date().toISOString() };
}
```

## 📊 Monitoring và Logging

### Winston Logger Setup
```typescript
// src/common/logger/winston.config.ts
import * as winston from 'winston';

export const winstonConfig = {
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
};
```

## 🔒 Security Best Practices

### Rate Limiting
```typescript
// src/common/guards/rate-limit.guard.ts
import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class RateLimitGuard extends ThrottlerGuard {}
```

### CORS Configuration
```typescript
// src/main.ts
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
});
```

### Helmet for Security Headers
```typescript
import * as helmet from 'helmet';
// src/main.ts
app.use(helmet());
```

## 🎯 Performance Optimization

### Database Indexing
```sql
-- Thêm indexes cho performance
CREATE INDEX CONCURRENTLY idx_flights_departure_time ON flights(departure_time);
CREATE INDEX CONCURRENTLY idx_bookings_user_id ON bookings(user_id);
CREATE INDEX CONCURRENTLY idx_flight_seats_flight_id ON flight_seats(flight_id);
```

### Caching Strategy
```typescript
// src/common/decorators/cache.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const CACHE_KEY = 'cache_key';
export const Cache = (key: string) => SetMetadata(CACHE_KEY, key);
```

## 📚 Resources và References

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT.io](https://jwt.io/)
- [Swagger/OpenAPI](https://swagger.io/)

## 🔧 Scripts

```bash
# Development
pnpm run start:dev      # Chạy với hot reload
pnpm run start:debug    # Debug mode
pnpm run start:prod     # Production mode

# Build & Test
pnpm run build          # Build project
pnpm run test           # Chạy unit tests
pnpm run test:e2e       # End-to-end tests
pnpm run test:cov       # Test coverage

# Code Quality
pnpm run lint           # ESLint
pnpm run format         # Prettier
```

## 📝 Ghi chú phát triển

### TODO:
- [ ] Setup Redis cho refresh token thay vì in-memory
- [ ] Implement email verification cho đăng ký
- [ ] Thêm rate limiting
- [ ] Setup Docker
- [ ] Unit tests đầy đủ
- [ ] API versioning
- [ ] File upload cho ảnh máy bay/sân bay

### Database Migrations:
Hiện tại sử dụng `synchronize: true` trong development. Trong production nên dùng migrations.

### Security:
- JWT secret nên được lưu trong environment variables
- Sử dụng HTTPS trong production
- Implement CORS properly
- Add input sanitization

## 🤝 Đóng góp

1. Fork project
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📄 License

This project is licensed under the UNLICENSED License.
