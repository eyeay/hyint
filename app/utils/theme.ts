import { CryptoTicker } from './api';

export interface ThemeColors {
  primary: string;
  primaryGlow: string;
  primaryGlowLow: string;
  background: string;
  text: string;
}

export const THEMES: Record<CryptoTicker, ThemeColors> = {
  bitcoin: {
    primary: '#F7931A', // Bitcoin orange
    primaryGlow: '#F7931A80', // Bitcoin orange with 50% opacity
    primaryGlowLow: '#F7931A40', // Bitcoin orange with 25% opacity
    background: 'rgba(247, 147, 26, 0.1)', // Bitcoin orange background
    text: '#F7931A',
  },
  hyperliquid: {
    primary: '#AFF9E6', // Current cyan
    primaryGlow: '#AEF9E680', // Current cyan with 50% opacity
    primaryGlowLow: '#AEF9E640', // Current cyan with 25% opacity
    background: 'rgba(175, 249, 230, 0.2)', // Current cyan background
    text: '#AFF9E6',
  },
};

export function getTheme(crypto: CryptoTicker): ThemeColors {
  return THEMES[crypto];
} 