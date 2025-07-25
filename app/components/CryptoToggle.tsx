'use client';

import { Switch } from '@headlessui/react';
import { type CryptoTicker } from '@/app/utils/api';

// Constants
const CRYPTO_OPTIONS = {
  hyperliquid: 'HYPE',
  bitcoin: 'BTC',
} as const;

const TOGGLE_STYLES = {
  container: 'flex items-center space-x-2',
  label: 'text-xs font-medium text-gray-300 dark:text-gray-400',
  switch: {
    base: 'relative inline-flex h-5 w-9 items-center transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
    enabled: '',
    disabled: '',
  },
  switchButton: {
    base: 'inline-block h-3 w-3 transform bg-white transition-transform',
    enabled: 'translate-x-5',
    disabled: 'translate-x-1',
  },
} as const;

interface CryptoToggleProps {
  /**
   * Callback function called when the toggle is switched
   * @param crypto - The newly selected cryptocurrency
   */
  onToggle: (crypto: CryptoTicker) => void;
  
  /**
   * The currently selected cryptocurrency
   * @default 'hyperliquid'
   */
  initialCrypto?: CryptoTicker;
}

/**
 * A toggle switch component for switching between different cryptocurrencies
 */
export default function CryptoToggle({ 
  onToggle, 
  initialCrypto = 'hyperliquid' 
}: CryptoToggleProps) {
  const isBitcoin = initialCrypto === 'bitcoin';

  /**
   * Handles the toggle switch change event
   * @param isEnabled - Whether the toggle is enabled (BTC) or not (HYPE)
   */
  const handleToggle = (isEnabled: boolean) => {
    onToggle(isEnabled ? 'bitcoin' : 'hyperliquid');
  };

  return (
    <div className={TOGGLE_STYLES.container}>
      {/* Hyperliquid Label */}
      <span className="text-xs font-bold" style={{ color: '#AFF9E6' }}>
        {CRYPTO_OPTIONS.hyperliquid}
      </span>
      
      {/* Toggle Switch */}
      <Switch
        checked={isBitcoin}
        onChange={handleToggle}
        className={TOGGLE_STYLES.switch.base}
        style={{
          clipPath: 'polygon(15% 0%, 85% 0%, 100% 15%, 100% 85%, 85% 100%, 15% 100%, 0% 85%, 0% 15%)',
          backgroundColor: isBitcoin ? '#F7931A' : '#AFF9E6'
        }}
      >
        <span className="sr-only">
          Toggle between {CRYPTO_OPTIONS.hyperliquid} and {CRYPTO_OPTIONS.bitcoin}
        </span>
        <span
          className={`
            ${TOGGLE_STYLES.switchButton.base}
            ${isBitcoin ? TOGGLE_STYLES.switchButton.enabled : TOGGLE_STYLES.switchButton.disabled}
          `}
          style={{
            clipPath: 'polygon(15% 0%, 85% 0%, 100% 15%, 100% 85%, 85% 100%, 15% 100%, 0% 85%, 0% 15%)'
          }}
        />
      </Switch>
      
      {/* Bitcoin Label */}
      <span className="text-xs font-bold" style={{ color: '#F7931A' }}>
        {CRYPTO_OPTIONS.bitcoin}
      </span>
    </div>
  );
}
