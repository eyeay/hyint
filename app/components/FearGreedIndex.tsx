'use client';

import { useQuery } from '@tanstack/react-query';
import React, { useRef, useState, useEffect } from 'react';
import { ThemeColors } from '../utils/theme';

// Types
type FearGreedClassification = 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';

interface FearGreedData {
  value: string;
  value_classification: FearGreedClassification;
  timestamp: string;
  time_until_update: string;
}

interface FearGreedIndexProps {
  theme: ThemeColors;
}

// Constants
const REFETCH_INTERVAL_MS = 3600000; // 1 hour
const THRESHOLDS = {
  EXTREME_FEAR: 20,
  FEAR: 45,
  NEUTRAL: 55,
  GREED: 75,
} as const;

const GRADIENT_CLASSES = {
  FEAR: 'bg-gradient-to-r from-red-600 to-red-400',
  NEUTRAL: 'bg-gradient-to-r from-orange-500 to-orange-300',
  GREED: 'bg-gradient-to-r from-green-600 to-green-400',
} as const;

const EMOJIS = {
  FEAR: '😨',
  NEUTRAL: '😐',
  GREED: '😋', // Yum emoji for Greed
} as const;

const CUT = 20; // px, cut distance for corners

/**
 * Component that displays the Bitcoin Fear & Greed Index
 */
export default function FearGreedIndex({ theme }: FearGreedIndexProps) {
  const { data, isLoading, error } = useQuery<FearGreedData, Error>({
    queryKey: ['fear-greed-index'],
    queryFn: fetchFearGreedData,
    staleTime: REFETCH_INTERVAL_MS,
    refetchInterval: REFETCH_INTERVAL_MS,
  });

  if (isLoading) {
    return <LoadingState />;
  }

  if (error || !data) {
    return <ErrorState error={error} />;
  }

  return <FearGreedDisplay data={data} theme={theme} />;
}

/**
 * Fetches the Fear & Greed Index data from the API
 */
async function fetchFearGreedData(): Promise<FearGreedData> {
  const response = await fetch('/api/fear-greed');
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch Fear & Greed Index: ${response.status} ${response.statusText}`);
  }
  
  const responseData = await response.json();
  
  if (!responseData || typeof responseData.value === 'undefined') {
    throw new Error('Invalid response format from API');
  }
  
  return {
    value: String(responseData.value),
    value_classification: (responseData.value_classification as FearGreedClassification) || 'Neutral',
    timestamp: responseData.timestamp || String(Math.floor(Date.now() / 1000)),
    time_until_update: responseData.time_until_update || '3600'
  };
}

/**
 * Determines the appropriate gradient class based on the Fear & Greed Index value
 */
function getGradientClass(value: number): string {
  if (value <= THRESHOLDS.FEAR) return GRADIENT_CLASSES.FEAR;
  if (value <= THRESHOLDS.NEUTRAL) return GRADIENT_CLASSES.NEUTRAL;
  return GRADIENT_CLASSES.GREED;
}

/**
 * Gets the appropriate emoji based on the Fear & Greed Index value
 */
function getEmoji(value: number): string {
  if (value <= THRESHOLDS.FEAR) return EMOJIS.FEAR;
  if (value <= THRESHOLDS.NEUTRAL) return EMOJIS.NEUTRAL;
  return EMOJIS.GREED;
}

/**
 * Loading state component
 */
function LoadingState() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!cardRef.current) return;
    function updateDimensions() {
      if (cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    }
    updateDimensions();
    const observer = new window.ResizeObserver(updateDimensions);
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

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

/**
 * Error state component
 */
function ErrorState({ error }: { error: unknown }) {
  // const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
  return (
    <div className="p-4">
      <div className="bg-white/30 dark:bg-gray-900/40 rounded-lg shadow-xl p-6 text-center">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Fear & Greed Index
        </h2>
        <div className="text-red-500 mb-2">Live data is temporarily unavailable. Please try again later.</div>
        <div className="text-gray-500 text-xs">(You can try refreshing the page.)</div>
      </div>
    </div>
  );
}

/**
 * Main display component for the Fear & Greed Index
 */
function FearGreedDisplay({ data, theme }: { data: FearGreedData; theme: ThemeColors }) {
  const value = parseInt(data.value, 10);
  const classification = data.value_classification || 'Neutral';
  const lastUpdated = data.timestamp && !isNaN(parseInt(data.timestamp, 10))
    ? new Date(parseInt(data.timestamp, 10) * 1000).toLocaleDateString()
    : 'N/A';

  // 3D tilt effect logic
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    // Max tilt in degrees
    const maxTilt = 2.52;
    // Calculate rotation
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

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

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
    // Initial set
    updateDimensions();
    return () => {
      if (observer && cardRef.current) observer.unobserve(cardRef.current);
    };
  }, [isExpanded]);

  const { width, height } = dimensions;
  // Only render SVG if we have valid dimensions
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

  return (
    <div className={`${isExpanded ? 'fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center' : 'p-4'}`}>
      <div
        ref={cardRef}
        className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer ${
          isExpanded ? 'w-full max-w-4xl max-h-96' : ''
        }`}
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
        
        {/* SVG White Outline for Cut Corners - now above the glass background */}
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
            BTC Fear & Greed Index
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold text-white">
                    {value}
                  </span>
                  <span className="ml-1 text-lg text-gray-500 dark:text-gray-400">/100</span>
                </div>
                <div className="text-gray-500 dark:text-gray-400">{classification}</div>
              </div>
              <span className="text-5xl">{getEmoji(value)}</span>
            </div>

            <ProgressBar value={value} />

            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>0 - Fear</span>
              <span>50 - Neutral</span>
              <span>100 - Greed</span>
            </div>

            <div className="pt-4 text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
              Last updated: {lastUpdated}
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
      </div>
    </div>
  );
}

/**
 * Progress bar component for the Fear & Greed Index
 */
function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700 overflow-hidden">
      <div 
        className={`h-full rounded-full ${getGradientClass(value)}`}
        style={{
          width: `${value}%`,
          transition: 'width 0.5s ease-in-out',
        }}
      />
    </div>
  );
}