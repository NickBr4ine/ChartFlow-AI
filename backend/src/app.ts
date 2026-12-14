import "reflect-metadata";
import { type ArgumentsHost, Catch, HttpException } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Response } from "express";
import { AppModule } from "./app.module";

// Never reflect parser messages, malformed payloads or upstream errors.
@Catch()
class PublicErrorFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = error instanceof HttpException ? error.getStatus() : 500;
    const payload = error instanceof HttpException ? error.getResponse() : null;
    if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "object") {
      response.status(status).json(payload);
      return;
    }
    response.status(status).json({
      error: { code: "REQUEST_FAILED", message: status >= 500 ? "Service unavailable" : "Invalid request" }
    });
  }
}

export async function createApplication() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false, logger: false });
  app.enableCors({
    origin: ["http://127.0.0.1:5173", "http://localhost:5173"],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"]
  });
  app.useBodyParser("json", { limit: "8kb", inflate: false });
  app.useGlobalFilters(new PublicErrorFilter());
  app.setGlobalPrefix("api");
  return app;
}
