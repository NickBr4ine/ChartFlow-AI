import { useState } from "react";
import { AuthGate } from "./AuthGate";
import { TradingDashboard } from "./TradingDashboard";

export function AuthenticatedTradingApp() {
  const [connect, setConnect] = useState(false);

  if (!connect) {
    return <TradingDashboard onSwitch={() => setConnect(true)} />;
  }

  return (
    <AuthGate onBack={() => setConnect(false)}>
      {(session) => <TradingDashboard authToken={session.token} onSwitch={() => setConnect(false)} />}
    </AuthGate>
  );
}
