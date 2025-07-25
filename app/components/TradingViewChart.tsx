'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ThemeColors } from '../utils/theme';

type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL';

interface TradingViewChartProps {
  symbol: string;
  className?: string;
  height?: number;
  theme: ThemeColors;
}

// Extend the Window interface to include TradingView
interface CustomWindow extends Window {
  TradingView?: any;
}

declare const window: CustomWindow;

const CUT = 20; // px, cut distance for corners

export default function TradingViewChart({
  symbol = 'BTCUSDC',
  className = '',
  height = 500,
  theme,
}: TradingViewChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  // Generate a unique id for the chart container (in case of multiple instances)
  const chartId = `tradingview-chart-${symbol.replace(/[^a-zA-Z0-9]/g, '')}`;
  const widgetRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Load TradingView script
  useEffect(() => {
    if (window.TradingView) {
      setScriptLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      console.log('TradingView script loaded');
      setScriptLoaded(true);
    };
    script.onerror = () => {
      console.error('Failed to load TradingView script');
      setError('Failed to load TradingView chart. Please try again later.');
    };
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // Create TradingView widget when script is loaded and container is present
  useEffect(() => {
    if (!scriptLoaded) return;
    if (!window.TradingView) return;
    if (!chartContainerRef.current) return;
    
    // Clean up existing widget if it exists
    if (widgetRef.current) {
      chartContainerRef.current.innerHTML = '';
    }
    
    widgetRef.current = new window.TradingView.widget({
      autosize: true,
      symbol: symbol,
      interval: '1D', // Fixed interval
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      toolbar_bg: '#1E1E1E',
      enable_publishing: false,
      hide_top_toolbar: false,
      hide_side_toolbar: false,
      allow_symbol_change: false,
      save_image: false,
      container_id: chartId,
      overrides: {
        'paneProperties.background': '#1E1E1E',
        'paneProperties.vertGridProperties.color': '#2B2B43',
        'paneProperties.horzGridProperties.color': '#2B2B43',
        'symbolWatermarkProperties.transparency': 90,
        'scalesProperties.textColor': '#D9D9D9',
        'mainSeriesProperties.candleStyle.upColor': '#26a69a',
        'mainSeriesProperties.candleStyle.downColor': '#ef5350',
        'mainSeriesProperties.candleStyle.borderUpColor': '#26a69a',
        'mainSeriesProperties.candleStyle.borderDownColor': '#ef5350',
        'mainSeriesProperties.candleStyle.wickUpColor': '#26a69a',
        'mainSeriesProperties.candleStyle.wickDownColor': '#ef5350',
      },
      ready: () => {
        console.log('TradingView widget ready');
      },
    });
    
    // Cleanup on unmount
    return () => {
      if (chartContainerRef.current) {
        chartContainerRef.current.innerHTML = '';
      }
    };
  }, [scriptLoaded, symbol, chartId]);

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
    observer = new ResizeObserver((entries: ResizeObserverEntry[]) => {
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
  }, []);

  // SVG outline points
  const width = dimensions.width;
  const svgHeight = dimensions.height;
  const polygonPoints = width && svgHeight
    ? [
        `${CUT},0`,
        `${width - CUT},0`,
        `${width},${CUT}`,
        `${width},${svgHeight - CUT}`,
        `${width - CUT},${svgHeight}`,
        `${CUT},${svgHeight}`,
        `0,${svgHeight - CUT}`,
        `0,${CUT}`
      ].join(' ')
    : '';

  // Error state only
  if (error) {
    return (
      <div className="p-4">
        <div
          ref={cardRef}
          className="relative"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
            clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            minHeight: 300,
            minWidth: 320,
          }}
        >
          {width && svgHeight && (
            <svg
              width={width}
              height={svgHeight}
              className="absolute left-0 top-0 pointer-events-none z-10"
              style={{ width: '100%', height: '100%' }}
            >
              <polygon
                points={polygonPoints}
                fill="none"
                stroke="#fff"
                strokeWidth={2}
              />
            </svg>
          )}
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              BTCUSD Chart
            </h2>
            <div className="text-red-500">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  // Main card content (static, no tilt, no expand)
  const cardContent = (
    <div
      className="relative z-20 p-6 shadow-xl clip-corner-45"
      style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
        clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold" style={{ color: theme.primary }}>Chart</h3>
      </div>
      {/* TradingView chart container */}
      <div className="relative w-full" style={{ height: `${height}px` }}>
        <div ref={chartContainerRef} id={chartId} className="w-full h-full z-20" />
      </div>
    </div>
  );

  // Card wrapper (static, no tilt, no expand)
  return (
    <div className="p-4">
      <div
        ref={cardRef}
        className="relative"
        style={{}}
      >
        {/* SVG outline */}
        {width && svgHeight && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
            width={width}
            height={svgHeight}
            viewBox={`0 0 ${width} ${svgHeight}`}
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
        {cardContent}
      </div>
    </div>
  );
}
