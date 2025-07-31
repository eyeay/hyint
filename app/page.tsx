'use client';

import { useEffect, useState } from 'react';
import CryptoPrice from './components/BitcoinPrice';
import TwitterNews from './components/TwitterNews';
import FearGreedIndex from './components/FearGreedIndex';
import BitcoinDominance from './components/BitcoinDominance';
import MarketOverview from './components/MarketOverview';
import TradingViewChart from './components/TradingViewChart';
import HeaderToggle from './components/HeaderToggle';
import { CryptoTicker } from './utils/api';
import { getTheme } from './utils/theme';
import HyperliquidDominance from './components/HyperliquidDominance';
<<<<<<< HEAD
import HyperliquidOpenInterest from './components/HyperliquidOpenInterest';
import MobileMessage from './components/MobileMessage';
=======
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3

export default function Home() {
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoTicker>('hyperliquid');

  useEffect(() => {
    // Only run on client
    const stored = localStorage.getItem('selectedCrypto') as CryptoTicker | null;
    if (stored && stored !== selectedCrypto) {
      setSelectedCrypto(stored);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('selectedCrypto', selectedCrypto);
  }, [selectedCrypto]);

  const handleCryptoChange = (crypto: CryptoTicker) => {
    setSelectedCrypto(crypto);
  };

  const isBitcoin = selectedCrypto === 'bitcoin';
  const isHyperliquid = selectedCrypto === 'hyperliquid';
  const theme = getTheme(selectedCrypto);

  // Get the appropriate symbol for TradingView
  const getChartSymbol = () => {
    return isBitcoin ? 'BTCUSD' : 'HYPEUSD';
  };

  return (
    <div className="space-y-8 p-4 sm:p-6 relative">
<<<<<<< HEAD
      {/* Mobile Message */}
      <MobileMessage theme={theme} />
      
=======
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
      {/* Header Toggle - Top Right Corner */}
      <HeaderToggle selectedCrypto={selectedCrypto} onCryptoChange={handleCryptoChange} />
      
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold">
          <span style={{ color: theme.primary, textShadow: `0 0 4px ${theme.primaryGlow}, 0 0 8px ${theme.primaryGlow}` }}>Hy</span>
          <span style={{ color: 'white', textShadow: 'none' }}>per</span>
          <span style={{ color: theme.primary, textShadow: `0 0 4px ${theme.primaryGlow}, 0 0 8px ${theme.primaryGlow}` }}> Int</span>
          <span style={{ color: 'white', textShadow: 'none' }}>el</span>
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          by TRIFECTA
        </p>
      </header>

      <div className="space-y-6">
        <div className="grid gap-6">
          {/* Price Widget - Always visible */}
          <div className="space-y-6">
            <CryptoPrice onCryptoChange={handleCryptoChange} selectedCrypto={selectedCrypto} theme={theme} />
            
            {/* Chart Widget - TradingView for both Bitcoin and Hyperliquid */}
            <TradingViewChart symbol={getChartSymbol()} height={600} theme={theme} />
          </div>

          {/* Bottom Grid - Conditional widgets */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              {/* Bitcoin-specific widgets - only show when Bitcoin is selected */}
              {isBitcoin && (
                <>
                  <div className="h-[300px] overflow-hidden">
                    <FearGreedIndex theme={theme} />
                  </div>
                  <div className="space-y-4">
                    <MarketOverview theme={theme} />
                    <BitcoinDominance theme={theme} />
                  </div>
                </>
              )}
              
              {/* Hyperliquid-specific widgets - only show when Hyperliquid is selected */}
              {isHyperliquid && (
<<<<<<< HEAD
                <div className="space-y-2">
                  <div className="h-[300px] overflow-hidden">
                    <HyperliquidOpenInterest theme={theme} />
                  </div>
                  <HyperliquidDominance theme={theme} />
=======
                <div className="space-y-4">
                  <div className="h-[300px] overflow-hidden">
                    <div className="bg-gray-800 rounded-lg p-6 h-full flex items-center justify-center">
                      <div className="text-center">
                        <h3 className="text-xl font-semibold" style={{ color: theme.primary }}>Hyperliquid Analytics</h3>
                        <p className="text-gray-400">Coming soon...</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-gray-800 rounded-lg p-6">
                      <div className="text-center">
                        <h3 className="text-xl font-semibold" style={{ color: theme.primary }}>Hyperliquid Metrics</h3>
                        <p className="text-gray-400">Coming soon...</p>
                      </div>
                    </div>
                    <HyperliquidDominance theme={theme} />
                  </div>
>>>>>>> 95dadc9a2251da70c8bcd0d7a5005747946535e3
                </div>
              )}
            </div>
            
            {/* News Widget - Always visible */}
            <TwitterNews theme={theme} />
          </div>
        </div>
      </div>
    </div>
  );
}
