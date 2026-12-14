import { randomBytes } from "node:crypto";
import { createApplication } from "./app";

test("local API restricts origins, protects analysis and keeps secrets out of failures", async () => {
  const original = process.env;
  const password = randomBytes(18).toString("hex");
  process.env = {
    ...original, AUTH_USERNAME: "study", AUTH_PASSWORD: password,
    AUTH_TOKEN_SECRET: randomBytes(32).toString("hex"), MARKET_SOURCE: "simulated", INSIGHT_SOURCE: "local"
  };
  const app = await createApplication();
  try {
    await app.listen(0, "127.0.0.1");
    const url = (await app.getUrl()) + "/api";
    const query = url + "/market-analysis?symbol=BTCUSDT&timeframe=4h";
    const denied = await fetch(query, { headers: { Origin: "https://example.invalid" } });
    expect(denied.status).toBe(401);
    expect(denied.headers.get("access-control-allow-origin")).toBeNull();

    const login = (body: string) => fetch(url + "/auth/login", {
      method: "POST", body, headers: { "Content-Type": "application/json" }
    });
    const invalid = await login(JSON.stringify({ username: "other", password }));
    expect(invalid.status).toBe(401);
    expect(await invalid.text()).not.toContain(password);
    const malformed = await login("{" + password);
    expect(malformed.status).toBe(400);
    expect(await malformed.text()).not.toContain(password);

    const session = await login(JSON.stringify({ username: "study", password }));
    expect(session.status).toBe(201);
    expect(session.headers.get("cache-control")).toBe("no-store");
    const { token } = await session.json() as { token: string };
    const headers = { Authorization: "Bearer " + token, Origin: "http://127.0.0.1:5173" };
    const valid = await fetch(query, { headers });
    expect(valid.status).toBe(200);
    expect(valid.headers.get("access-control-allow-origin")).toBe(headers.Origin);
    expect((await valid.json() as { source: string }).source).toBe("simulated");
    for (const value of ["229", "1001", "2.3e2"]) {
      const bad = await fetch(query + "&limit=" + value, { headers });
      expect(bad.status).toBe(400);
      expect(await bad.text()).not.toContain(token);
    }
  } finally {
    await app.close();
    process.env = original;
  }
}, 15000);
