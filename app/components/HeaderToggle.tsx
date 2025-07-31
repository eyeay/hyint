'use client';

import CryptoToggle from './CryptoToggle';
import { CryptoTicker } from '@/app/utils/api';

interface HeaderToggleProps {
  selectedCrypto: CryptoTicker;
  onCryptoChange: (crypto: CryptoTicker) => void;
}

export default function HeaderToggle({ selectedCrypto, onCryptoChange }: HeaderToggleProps) {
  return (
    <div className="absolute top-4 right-4 z-10">
      <CryptoToggle 
        onToggle={onCryptoChange} 
        initialCrypto={selectedCrypto} 
      />
    </div>
  );
} 