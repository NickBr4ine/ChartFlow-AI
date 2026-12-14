import { type FormEvent, type ReactNode, useState, useEffect } from "react";
import { login, type AuthSession } from "../services/authService";

interface AuthGateProps {
  readonly children: (session: AuthSession) => ReactNode;
  readonly onBack: () => void;
}

export function AuthGate({ children, onBack }: AuthGateProps) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => setSession(null), session.expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [session]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      setSession(await login(username, password));
      setPassword("");
    } catch {
      setError("Confira suas credenciais e se a API local está configurada e ativa.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (session) return <>{children(session)}</>;

  return (
    <main className="flex min-h-screen items-center justify-center bg-chart-background px-5 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-md border border-chart-border bg-chart-panel p-5">
        <p className="text-sm font-semibold uppercase text-chart-cyan">ChartFlow AI</p>
        <h1 className="mt-2 text-xl font-semibold text-white">Conectar à API local</h1>
        <p className="mt-3 text-sm text-chart-muted">Opcional. Use os dados de acesso configurados no servidor. Para estudar sem uma conta, volte à simulação.</p>

        <label className="mt-5 block text-sm text-chart-muted">
          Usuário
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-chart-border bg-chart-background px-3 text-white outline-none focus:border-chart-cyan"
            required autoComplete="username"
          />
        </label>

        <label className="mt-4 block text-sm text-chart-muted">
          Senha
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 h-11 w-full rounded-md border border-chart-border bg-chart-background px-3 text-white outline-none focus:border-chart-cyan"
            type="password"
            required autoComplete="current-password"
          />
        </label>

        {error ? <p className="mt-3 text-sm text-chart-red">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-5 h-11 w-full rounded-md bg-chart-cyan px-4 text-sm font-semibold text-chart-background disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
        <button type="button" className="mt-4 w-full py-2" onClick={onBack}>Voltar à simulação</button>
      </form>
    </main>
  );
}
