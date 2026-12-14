import type { CryptoAsset } from "../types";

interface CryptoSelectorProps {
  readonly assets: readonly CryptoAsset[];
  readonly selectedSymbol: string;
  readonly onChange: (symbol: string) => void;
}

export function CryptoSelector({ assets, selectedSymbol, onChange }: CryptoSelectorProps) {
  return (
    <select className="asset" aria-label="Ativo" value={selectedSymbol} onChange={event => onChange(event.target.value)}>
      {assets.map(asset => (
        <option key={asset.symbol} value={asset.symbol}>{asset.name} ({asset.icon}/USDT)</option>
      ))}
    </select>
  );
}
