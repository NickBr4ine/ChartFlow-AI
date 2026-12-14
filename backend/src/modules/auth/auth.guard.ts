import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, Inject } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token = /^Bearer\s+(\S+)$/i.exec(request.headers.authorization ?? "")?.[1];

    if (token && this.authService.verifyToken(token)) {
      return true;
    }

    throw new UnauthorizedException({
      error: {
        code: "AUTH_REQUIRED",
        message: "Authentication is required"
      }
    });
  }
}
