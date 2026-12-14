import { createApplication } from "./app";

async function bootstrap() {
  const app = await createApplication();
  await app.listen(Number(process.env.PORT ?? 3333), "127.0.0.1");
  console.log(`Nest API listening at ${await app.getUrl()}`);
}

void bootstrap().catch(() => {
  console.error("Cannot start local API. Check configuration and port availability.");
  process.exitCode = 1;
});
