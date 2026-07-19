import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

// Controllers
import { AuthController } from './controllers/auth.controller';
import { UsersController } from './controllers/users.controller';
import { RolesController } from './controllers/roles.controller';

// Services
import { AuthService } from './services/auth.service';
import { UsersService } from './services/users.service';
import { RolesService } from './services/roles.service';

// Repositories
import { UsersRepository } from './repositories/users.repository';
import { RolesRepository } from './repositories/roles.repository';

// Strategies
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

// Guards
import { RolesGuard } from './guards/roles.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key-change-in-production'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN', '1d') },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, UsersController, RolesController],
  providers: [
    // Repositories
    UsersRepository,
    RolesRepository,
    // Services
    AuthService,
    UsersService,
    RolesService,
    // Strategies
    JwtStrategy,
    LocalStrategy,
    // Guards
    RolesGuard,
    JwtAuthGuard,
  ],
  exports: [
    UsersService,
    RolesService,
    AuthService,
    JwtAuthGuard,
    RolesGuard,
  ],
})
export class IamModule {}
