'use client';

import React, { useRef, useState, useEffect } from 'react';
import { ThemeColors } from '../utils/theme';

interface BitcoinData {
  btcDominance: number | null;
  change24h: number;
  source: string;
  timestamp: string;
}

interface BitcoinDominanceProps {
  theme: ThemeColors;
}

const CUT = 20; // px, cut distance for corners

export default function BitcoinDominance({ theme }: BitcoinDominanceProps) {
  const [data, setData] = useState<BitcoinData>({
    btcDominance: null,
    change24h: 0,
    source: 'initial',
    timestamp: new Date().toISOString()
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Fetch data logic (unchanged)
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/global');
      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const responseData = await response.json();
      const btcDominance = responseData.btcDominance;
      const change24h = responseData.change24h || 0;
      setData({
        btcDominance,
        change24h,
        source: responseData.source || 'coingecko',
        timestamp: new Date().toISOString()
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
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

  // Widget content
  const cardStyle = {
    transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
  };
  const clipPath = `polygon(
    ${CUT}px 0%,
    calc(100% - ${CUT}px) 0%,
    100% ${CUT}px,
    100% calc(100% - ${CUT}px),
    calc(100% - ${CUT}px) 100%,
    ${CUT}px 100%,
    0% calc(100% - ${CUT}px),
    0% ${CUT}px
  )`;

  // Loading and error states
  if (isLoading) {
    return (
      <div
        className="relative cursor-pointer"
        style={{ minHeight: 120 }}
      >
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath,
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
      <div
        className="relative cursor-pointer"
        style={{ minHeight: 120 }}
      >
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath,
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
              Bitcoin Dominance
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
  const isPositive = data.change24h >= 0;
  const changeIcon = isPositive ? '▲' : '▼';
  const cardContent = (
    <div className="relative z-10 p-6">
      <h2 className="text-xl font-semibold mb-4" style={{ color: theme.primary }}>
        Bitcoin Dominance
      </h2>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline">
              <span className="text-4xl font-bold text-white">
                {data.btcDominance?.toFixed(2) || '--'}%
              </span>
            </div>
            <div className="text-gray-500 dark:text-gray-400">Market Share</div>
          </div>
          <div className="text-right">
            <span className={`text-sm font-medium flex items-center ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
              <span className="mr-1">{changeIcon}</span>
              {Math.abs(data.change24h).toFixed(2)}%
            </span>
            <div className="text-xs text-gray-500 dark:text-gray-400">24h change</div>
          </div>
        </div>

        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
          Last updated: {new Date(data.timestamp).toLocaleString()}
        </div>
        
        {isExpanded && (
          <div className="absolute top-4 right-4">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(false);
              }}
              className="text-gray-400 hover:text-white text-2xl font-bold"
            >
              ×
            </button>
          </div>
        )}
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
          style={{ ...cardStyle, minHeight: 120, minWidth: 260, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onMouseEnter={handleMouseEnter}
          onClick={e => e.stopPropagation()}
        >
          {/* Glass background with cut corners */}
          <div
            className="absolute inset-0 p-6 z-10"
            style={{
              background: isHovered 
                ? theme.background
                : 'rgba(255,255,255,0.1)',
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
    <div
      className="p-4"
      onClick={() => setIsExpanded(true)}
    >
      <div
        ref={cardRef}
        className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer`}
        style={{ ...cardStyle, minHeight: 120, minWidth: 260, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
      >
        {/* Glass background with cut corners */}
        <div
          className="absolute inset-0 p-6 z-10"
          style={{
            background: isHovered 
              ? theme.background
              : 'rgba(255,255,255,0.1)',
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
