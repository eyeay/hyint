import React, { useRef, useState, useEffect } from 'react';
import { ThemeColors } from '../utils/theme';

interface HyperliquidOpenInterestData {
  totalOpenInterest: number;
  assetCount: number;
  openInterestBTC: number;
  btcPriceUSD: number;
  timestamp: string;
  source: string;
}

interface HyperliquidOpenInterestProps {
  theme: ThemeColors;
}

const CUT = 20; // px, cut distance for corners

export default function HyperliquidOpenInterest({ theme }: HyperliquidOpenInterestProps) {
  const [data, setData] = useState<HyperliquidOpenInterestData>({
    totalOpenInterest: 0,
    assetCount: 0,
    openInterestBTC: 0,
    btcPriceUSD: 0,
    timestamp: new Date().toISOString(),
    source: 'fallback'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Fetch data logic
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/hyperliquid-open-interest');
      if (!res.ok) throw new Error('Failed to fetch Hyperliquid open interest');
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setData({
        totalOpenInterest: result.totalOpenInterest,
        assetCount: result.assetCount,
        openInterestBTC: result.openInterestBTC,
        btcPriceUSD: result.btcPriceUSD,
        timestamp: result.timestamp,
        source: result.source
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 300000); // 5 minutes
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
    updateDimensions();
    const raf = requestAnimationFrame(updateDimensions);
    return () => {
      if (observer && cardRef.current) observer.unobserve(cardRef.current);
      cancelAnimationFrame(raf);
    };
  }, [isExpanded, isLoading, data]);

  // 3D tilt effect
  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * 8;
    const rotateY = ((x - centerX) / centerX) * -8;
    setTilt({ x: rotateX, y: rotateY });
  }
  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }
  function handleMouseEnter() {
    setIsHovered(true);
  }

  // SVG outline points
  function getPolygonPoints(width: number, height: number, cut: number) {
    return [
      [cut, 0],
      [width - cut, 0],
      [width, cut],
      [width, height - cut],
      [width - cut, height],
      [cut, height],
      [0, height - cut],
      [0, cut],
    ]
      .map(([x, y]) => `${x},${y}`)
      .join(' ');
  }

  // Format number for display
  const formatNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  // Loading and error states
  if (isLoading) {
    return (
      <div className="relative cursor-pointer" style={{ minHeight: 120 }}>
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            minHeight: 120,
            minWidth: 260,
            pointerEvents: 'none',
          }}
        >
          <svg
            width={dimensions.width}
            height={dimensions.height}
            className="absolute left-0 top-0 pointer-events-none z-10"
            style={{ width: '100%', height: '100%' }}
          >
            <polygon
              points={getPolygonPoints(dimensions.width, dimensions.height, CUT)}
              fill="none"
              stroke="#fff"
              strokeWidth={2}
            />
          </svg>
          <div className="p-6 animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative cursor-pointer" style={{ minHeight: 120 }}>
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            minHeight: 120,
            minWidth: 260,
            pointerEvents: 'none',
          }}
        >
          <svg
            width={dimensions.width}
            height={dimensions.height}
            className="absolute left-0 top-0 pointer-events-none z-10"
            style={{ width: '100%', height: '100%' }}
          >
            <polygon
              points={getPolygonPoints(dimensions.width, dimensions.height, CUT)}
              fill="none"
              stroke="#fff"
              strokeWidth={2}
            />
          </svg>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Hyperliquid Open Interest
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

  // Main card content
  const cardContent = (
    <div className="relative z-10 p-6">
      <h2 className="text-xl font-semibold mb-4" style={{ color: theme.primary }}>
        Hyperliquid Open Interest
      </h2>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline">
              <span className="text-4xl font-bold text-white">
                {formatNumber(data.totalOpenInterest)}
              </span>
            </div>
            <div className="text-gray-500 dark:text-gray-400">Total Open Interest</div>
          </div>
          <div className="text-right">
            <span className="text-sm font-medium text-blue-400">
              {data.openInterestBTC.toFixed(2)} BTC
            </span>
            <div className="text-xs text-gray-500 dark:text-gray-400">Open Interest</div>
          </div>
        </div>
        <div className="text-xs text-gray-400 mt-2">
          {data.assetCount} Assets • Data from <a href="https://app.hyperliquid.xyz" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-400">Hyperliquid</a>
        </div>
      </div>
    </div>
  );

  // Expanded overlay
  if (isExpanded) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center" onClick={() => setIsExpanded(false)}>
        <div
          ref={cardRef}
          className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer w-full max-w-4xl max-h-96`}
          style={{ minHeight: 120, minWidth: 260, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onMouseEnter={handleMouseEnter}
          onClick={e => e.stopPropagation()}
        >
          {/* Glass background with cut corners */}
          <div
            className="absolute inset-0 p-6 z-10"
            style={{
              background: isHovered ? theme.background : 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
              clipPath:
                `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            }}
          />
          {/* SVG White Outline for Cut Corners */}
          {dimensions.width && dimensions.height && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-30"
              width={dimensions.width}
              height={dimensions.height}
              viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
              style={{ display: 'block' }}
            >
              <polygon
                points={getPolygonPoints(dimensions.width, dimensions.height, CUT)}
                fill="none"
                stroke="white"
                strokeOpacity="0.25"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl font-bold z-40"
            onClick={() => setIsExpanded(false)}
            aria-label="Close"
          >
            ×
          </button>
          {cardContent}
        </div>
      </div>
    );
  }

  // Collapsed card
  return (
    <div className="p-4" onClick={() => setIsExpanded(true)}>
      <div
        ref={cardRef}
        className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer`}
        style={{ minHeight: 120, minWidth: 260, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
      >
        {/* Glass background with cut corners */}
        <div
          className="absolute inset-0 p-6 z-10"
          style={{
            background: isHovered ? theme.background : 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
            clipPath:
              `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
          }}
        />
        {/* SVG White Outline for Cut Corners */}
        {dimensions.width && dimensions.height && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
            width={dimensions.width}
            height={dimensions.height}
            viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
            style={{ display: 'block' }}
          >
            <polygon
              points={getPolygonPoints(dimensions.width, dimensions.height, CUT)}
              fill="none"
              stroke="white"
              strokeOpacity="0.25"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {cardContent}
      </div>
    </div>
  );
} 