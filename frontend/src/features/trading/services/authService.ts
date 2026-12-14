export interface AuthSession {
  readonly token: string;
  readonly username: string;
  readonly expiresAt: number;
}

export async function login(username: string, password: string): Promise<AuthSession> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    redirect: "error",
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error("Login failed");
  const session = await response.json() as AuthSession;
  if (!session.token || !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) {
    throw new Error("Invalid session");
  }
  return session;
}
