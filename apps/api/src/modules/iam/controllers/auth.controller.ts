import { Controller, Post, Body, Request, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LocalAuthGuard } from '../../common/guards/local-auth.guard';

class LoginDto {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req: any, @Body() loginDto: LoginDto) {
    return this.authService.login(req.user);
  }

  @Post('refresh')
  async refresh(@Body() body: { access_token: string }) {
    // Aquí se podría implementar lógica para refresh token con JWT expirado
    // Por ahora, solo decodificamos el token
    const decoded = await this.authService.decodeToken(body.access_token);
    if (!decoded) {
      return { error: 'Token inválido' };
    }
    
    // En una implementación completa, aquí se validaría el refresh token
    // y se generaría un nuevo access token
    return this.authService.refreshToken(decoded);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout() {
    // En una implementación stateless con JWT, el logout es del lado del cliente
    // Solo retornamos éxito
    return { message: 'Sesión cerrada exitosamente' };
  }
}
