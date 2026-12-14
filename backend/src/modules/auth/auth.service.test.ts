import { randomBytes } from "node:crypto";
import { AuthService } from "./auth.service";

const original = process.env;

beforeEach(() => {
  process.env = { ...original };
  delete process.env.AUTH_USERNAME;
  delete process.env.AUTH_PASSWORD;
  delete process.env.AUTH_TOKEN_SECRET;
});

afterEach(() => {
  process.env = original;
  jest.restoreAllMocks();
});

function configure() {
  process.env.AUTH_USERNAME = "operator";
  process.env.AUTH_PASSWORD = randomBytes(16).toString("hex");
  process.env.AUTH_TOKEN_SECRET = randomBytes(32).toString("hex");
  return process.env.AUTH_PASSWORD;
}

test("access remains disabled without all three settings or with a reused secret", () => {
  expect(new AuthService().login("", "")).toBeNull();
  const password = configure();
  delete process.env.AUTH_TOKEN_SECRET;
  expect(new AuthService().login("operator", password)).toBeNull();
  process.env.AUTH_TOKEN_SECRET = password;
  expect(new AuthService().login("operator", password)).toBeNull();
});

test("only a valid session is accepted, including in development", () => {
  const password = configure();
  const auth = new AuthService();
  expect(auth.login("operator", "")).toBeNull();
  const session = auth.login("operator", password)!;
  expect(auth.verifyToken(session.token)).toBe(true);
  expect(auth.verifyToken("untrusted")).toBe(false);
  expect(auth.verifyToken(session.token + ".")).toBe(false);
  jest.spyOn(Date, "now").mockReturnValue(session.expiresAt);
  expect(auth.verifyToken(session.token)).toBe(false);
});
