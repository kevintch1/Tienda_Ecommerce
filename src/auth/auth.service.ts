import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';

import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterAuthDto } from './dto/register-auth.dto.js';
import { LoginAuthDto } from './dto/login-auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) { }

  // REGISTRO
  async register(registerAuthDto: RegisterAuthDto) {
    const { nombre, email, password } = registerAuthDto;

    // 1. Comprobar si el correo ya está registrado
    const usuarioExistente = await this.prisma.usuario.findUnique({
      where: { email },
    });

    if (usuarioExistente) {
      throw new ConflictException('El correo ya está registrado');
    }

    // 2. Buscar el rol CLIENTE
    const rolCliente = await this.prisma.rol.findUnique({
      where: { nombre: 'CLIENTE' },
    });

    if (!rolCliente) {
      throw new NotFoundException(
        'No existe el rol CLIENTE en la base de datos',
      );
    }

    // 3. Proteger la contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Crear el usuario
    const usuario = await this.prisma.usuario.create({
      data: {
        nombre,
        email,
        passwordHash,
        rolId: rolCliente.id,
      },
      select: {
        id: true,
        nombre: true,
        email: true,
        activo: true,
        rol: {
          select: {
            nombre: true,
          },
        },
      },
    });

    return {
      message: 'Usuario registrado correctamente',
      usuario,
    };
  }

  // INICIO DE SESIÓN
  async login(loginAuthDto: LoginAuthDto) {
    const { email, password } = loginAuthDto;

    // 1. Buscar usuario por correo
    const usuario = await this.prisma.usuario.findUnique({
      where: { email },
      include: {
        rol: true,
      },
    });

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // 2. Comparar contraseña con el hash guardado
    const passwordValida = await bcrypt.compare(
      password,
      usuario.passwordHash,
    );

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // 3. Crear contenido del JWT
    const payload = {
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol.nombre,
    };

    // 4. Firmar el token
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      message: 'Inicio de sesión exitoso',
      access_token: accessToken,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol.nombre,
      },
    };
  }
}