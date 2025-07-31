'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ThemeColors } from '../utils/theme';

interface MarketData {
  totalMarketCap: number;
  totalVolume: number;
  marketCapChange24h: number;
  volumeChange24h: number;
  timestamp: string;
  source?: string;
  error?: string;
}

interface MarketOverviewProps {
  theme: ThemeColors;
}

const CUT = 20; // px, cut distance for corners

export default function MarketOverview({ theme }: MarketOverviewProps) {
  const [data, setData] = useState<MarketData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Fetch data logic (unchanged)
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/global');
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const responseData = await response.json();
      const marketCap = responseData.data?.total_market_cap?.usd;
      const volume24h = responseData.data?.total_volume?.usd;
      const marketCapChange = responseData.data?.market_cap_change_percentage_24h_usd;
      let volumeChange24h = 0;
      if (responseData.data?.total_volume?.usd_24h_change !== undefined) {
        volumeChange24h = responseData.data.total_volume.usd_24h_change;
      } else if (responseData.data?.total_volume?.usd_24h_ago && volume24h && responseData.data.total_volume.usd_24h_ago > 0) {
        volumeChange24h = ((volume24h - responseData.data.total_volume.usd_24h_ago) / responseData.data.total_volume.usd_24h_ago) * 100;
      } else if (marketCapChange !== undefined) {
        volumeChange24h = marketCapChange;
      }
      if (marketCap === undefined || volume24h === undefined) throw new Error('Missing required market data in response');
      const marketData: MarketData = {
        totalMarketCap: marketCap,
        totalVolume: volume24h,
        marketCapChange24h: marketCapChange || 0,
        volumeChange24h: volumeChange24h,
        timestamp: responseData.timestamp || new Date().toISOString(),
        source: responseData.source || 'coingecko'
      };
      setData(marketData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load market data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 300000);
    return () => clearInterval(interval);
  }, []);

  // ResizeObserver for outline
  useEffect(() => {
    if (!cardRef.current) return;
    let observer: ResizeObserver | null = null;
    function updateDimensions() {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    }
    observer = new window.ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });
    observer.observe(cardRef.current);
    // Initial set in case observer is slow
    updateDimensions();
    // Force update after first paint
    const raf = requestAnimationFrame(updateDimensions);
    return () => {
      if (observer && cardRef.current) observer.unobserve(cardRef.current);
      observer?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [isExpanded, isLoading, data]);

  // 3D tilt handlers
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const maxTilt = 2.52;
    const rotateY = ((x - centerX) / centerX) * maxTilt;
    const rotateX = -((y - centerY) / centerY) * maxTilt;
    setTilt({ x: rotateX, y: rotateY });
  };
  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };
  const handleMouseEnter = () => {
    setIsHovered(true);
  };
  const handleClick = () => {
    setIsExpanded(!isExpanded);
  };

  // Formatters
  const formatCurrency = (value: number) => {
    if (!value && value !== 0) return '$--';
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };
  const formatPercentage = (value: number) => {
    const isPositive = value >= 0;
    return (
      <span className={`text-sm font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
        {isPositive ? '▲' : '▼'} {Math.abs(value).toFixed(2)}%
      </span>
    );
  };

  // SVG outline points
  const { width, height } = dimensions;
  const polygonPoints = width && height
    ? [
        `${CUT},0`,
        `${width - CUT},0`,
        `${width},${CUT}`,
        `${width},${height - CUT}`,
        `${width - CUT},${height}`,
        `${CUT},${height}`,
        `0,${height - CUT}`,
        `0,${CUT}`
      ].join(' ')
    : '';

  // Loading state
  if (isLoading) {
    return (
      <div className="p-4">
        <div
          ref={cardRef}
          className="relative shadow-xl transition-all duration-300 ease-out"
          style={{
            minHeight: 120,
            minWidth: 260,
            pointerEvents: 'none',
          }}
        >
          {/* Glass background with cut corners */}
          <div
            className="absolute inset-0 p-6 z-10"
            style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
              clipPath:
                `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            }}
          />
          {/* SVG White Outline for Cut Corners */}
          {width && height && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-30"
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              style={{ display: 'block' }}
            >
              <polygon
                points={polygonPoints}
                fill="none"
                stroke="white"
                strokeOpacity="0.25"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          <div className="relative z-10 p-6 animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="p-4">
        <div
          ref={cardRef}
          className="relative shadow-xl transition-all duration-300 ease-out"
          style={{
            minHeight: 120,
            minWidth: 260,
            pointerEvents: 'none',
          }}
        >
          {/* Glass background with cut corners */}
          <div
            className="absolute inset-0 p-6 z-10"
            style={{
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
              clipPath:
                `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            }}
          />
          {/* SVG White Outline for Cut Corners */}
          {width && height && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-30"
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              style={{ display: 'block' }}
            >
              <polygon
                points={polygonPoints}
                fill="none"
                stroke="white"
                strokeOpacity="0.25"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          <div className="relative z-10 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Market Overview
            </h2>
            <div className="text-red-500">Live data is temporarily unavailable. Please try again later.</div>
            <button 
              onClick={fetchData}
              className="mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-200"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isExpanded ? 'fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center' : 'p-4'}`}>
      <div
        ref={cardRef}
        className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer ${isExpanded ? 'w-full max-w-4xl max-h-96' : ''}`}
        style={{
          transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        onClick={handleClick}
      >
        {/* Glass background with cut corners */}
        <div
          className="absolute inset-0 p-6 z-10"
          style={{
            background: isHovered 
              ? theme.background
              : 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
            clipPath:
              `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
          }}
        />
        {/* SVG White Outline for Cut Corners */}
        {width && height && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{ display: 'block' }}
          >
            <polygon
              points={polygonPoints}
              fill="none"
              stroke="white"
              strokeOpacity="0.25"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {/* Content */}
        <div className="relative z-10 p-6">
          <h2 className="text-xl font-semibold mb-4" style={{ color: theme.primary }}>
            Market Overview
          </h2>
          <div className="space-y-4">
            {/* Market Cap */}
            <div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Market Cap</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">24h</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xl font-bold text-white">
                  {formatCurrency(data.totalMarketCap)}
                </span>
                {data.marketCapChange24h !== 0 && (
                  formatPercentage(data.marketCapChange24h)
                )}
              </div>
            </div>
            {/* 24h Volume */}
            <div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">24h Volume</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">24h</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-lg font-semibold text-white">
                  {formatCurrency(data.totalVolume)}
                </span>
                {formatPercentage(data.volumeChange24h)}
              </div>
            </div>
            <div className="pt-4 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
              Last updated: {new Date(data.timestamp).toLocaleString()}
            </div>
            {isExpanded && (
              <div className="absolute top-4 right-4">
                <button 
                  onClick={e => { e.stopPropagation(); setIsExpanded(false); }}
                  className="text-gray-400 hover:text-white text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
