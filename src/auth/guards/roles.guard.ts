
import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator.js';

interface AuthenticatedRequest {
    user?: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const rolesPermitidos = this.reflector.getAllAndOverride<string[]>(
            ROLES_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (!rolesPermitidos || rolesPermitidos.length === 0) {
            return true;
        }

        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();

        const usuario = request.user;

        if (!usuario || !rolesPermitidos.includes(usuario.rol)) {
            throw new ForbiddenException(
                'No tienes permisos para realizar esta accion',
            );
        }

        return true;
    }
}
