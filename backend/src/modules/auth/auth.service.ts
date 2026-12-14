import { createHmac, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";

const SESSION_MS = 60 * 60 * 1000;

export interface AuthSession {
  readonly token: string;
  readonly username: string;
  readonly expiresAt: number;
}

@Injectable()
export class AuthService {
  private readonly username = process.env.AUTH_USERNAME?.trim() ?? "";
  private readonly password = process.env.AUTH_PASSWORD ?? "";
  private readonly secret = process.env.AUTH_TOKEN_SECRET ?? "";

  private get enabled(): boolean {
    return this.username.length > 0 && this.username.length <= 128 &&
      this.password.trim().length >= 12 && this.password.length <= 512 &&
      this.secret.trim().length >= 32 && this.secret !== this.password;
  }

  login(username: string, password: string): AuthSession | null {
    if (!this.enabled || !safeCompare(username.trim(), this.username) || !safeCompare(password, this.password)) {
      return null;
    }
    const expiresAt = Date.now() + SESSION_MS;
    const payload = { username: this.username, expiresAt };
    const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return { ...payload, token: `${encoded}.${this.sign(encoded)}` };
  }

  verifyToken(token: string): boolean {
    if (!this.enabled || token.length > 4096) return false;

    const parts = token.split(".");
    const [encoded, signature] = parts;
    if (parts.length !== 2 || !encoded || !signature || !safeCompare(signature, this.sign(encoded))) {
      return false;
    }
    try {
      const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
      return payload.username === this.username &&
        Number.isFinite(payload.expiresAt) && payload.expiresAt > Date.now();
    } catch {
      return false;
    }
  }

  private sign(value: string): string {
    return createHmac("sha256", this.secret).update(value).digest("base64url");
  }
}

function safeCompare(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}
