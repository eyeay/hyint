'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ThemeColors } from '../utils/theme';

interface Tweet {
  id: string;
  text: string;
  created_at: string;
  url: string;
  metrics?: {
    reply_count: number;
    retweet_count: number;
    like_count: number;
  };
  sentiment?: string;
  sentiment_score?: number;
}

interface TwitterNewsProps {
  theme: ThemeColors;
}

const CUT = 20; // px, cut distance for corners

const MOCK_TWEETS = [
  {
    id: '1',
    text: '🚀 Bitcoin just broke above $65,000! Institutional adoption continues to drive the market higher. This is just the beginning of the bull run! #Bitcoin #Crypto #BTC',
    username: 'watcherguru',
    name: 'Watcher Guru',
    created_at: new Date().toISOString(),
    url: 'https://x.com/WatcherGuru/status/1',
    metrics: {
      reply_count: 89,
      retweet_count: 1250,
      like_count: 3400,
      quote_count: 156
    },
    sentiment: 'bullish',
    sentiment_score: 0.8
  },
  {
    id: '2',
    text: '⚠️ Market correction incoming? Bitcoin showing signs of weakness as it approaches key support levels. Keep an eye on $60,000 support. #Bitcoin #Crypto #Trading',
    username: 'watcherguru',
    name: 'Watcher Guru',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    url: 'https://x.com/WatcherGuru/status/2',
    metrics: {
      reply_count: 67,
      retweet_count: 890,
      like_count: 2100,
      quote_count: 98
    },
    sentiment: 'bearish',
    sentiment_score: -0.6
  },
  {
    id: '3',
    text: '📊 Ethereum network upgrade completed successfully. Gas fees reduced by 40% and transaction speed improved. Neutral impact on price expected. #Ethereum #ETH #Crypto',
    username: 'watcherguru',
    name: 'Watcher Guru',
    created_at: new Date(Date.now() - 7200000).toISOString(),
    url: 'https://x.com/WatcherGuru/status/3',
    metrics: {
      reply_count: 34,
      retweet_count: 567,
      like_count: 1800,
      quote_count: 45
    },
    sentiment: 'neutral',
    sentiment_score: 0.1
  }
];

export default function TwitterNews({ theme }: TwitterNewsProps) {
  const [tweets, setTweets] = useState<any[]>([]);
  const [sentiment, setSentiment] = useState<{bullish: number, bearish: number, neutral: number} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const fetchTweets = async () => {
    try {
      const response = await fetch('/api/twitter');
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          setTweets(data);
          setLastUpdate(new Date());
        } else {
          setTweets(MOCK_TWEETS);
          setLastUpdate(new Date());
        }
      } else {
        setTweets(MOCK_TWEETS);
        setLastUpdate(new Date());
      }
    } catch (err) {
      setTweets(MOCK_TWEETS);
      setLastUpdate(new Date());
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSentiment = async () => {
    try {
      const response = await fetch('/api/twitter/sentiment');
      if (response.ok) {
        const data = await response.json();
        setSentiment(data);
      } else {
        setSentiment(null);
      }
    } catch (err) {
      setSentiment(null);
    }
  };

  useEffect(() => {
    fetchTweets();
    fetchSentiment();
    const interval = setInterval(() => {
      fetchTweets();
      fetchSentiment();
    }, 30000);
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
  }, [isExpanded, isLoading, tweets]);

  // 3D tilt effect
  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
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
  }
  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }
  function handleMouseEnter() {
    setIsHovered(true);
  }

  function handleTweetClick() {
    window.open('https://x.com/WatcherGuru', '_blank', 'noopener,noreferrer');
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

  // Loading state
  if (isLoading) {
    return (
      <div className="relative cursor-pointer" style={{ minHeight: 180 }}>
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            minHeight: 180,
            minWidth: 320,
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
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="relative cursor-pointer" style={{ minHeight: 180 }}>
        <div
          ref={cardRef}
          className="transition-all duration-300 ease-out shadow-xl bg-white/30 dark:bg-gray-900/40 backdrop-blur-lg border border-white/20"
          style={{
            clipPath: `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% calc(100% - ${CUT}px), calc(100% - ${CUT}px) 100%, ${CUT}px 100%, 0 calc(100% - ${CUT}px), 0 ${CUT}px)`,
            minHeight: 180,
            minWidth: 320,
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
              Latest Crypto News
            </h2>
            <div className="text-red-500">{error.message || 'Failed to load news'}</div>
            <button
              onClick={fetchTweets}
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
        News
      </h2>
      <div className="space-y-4">
        {tweets.length > 0 ? (
          tweets.map((tweet) => {
            // Determine label and emoji
            let label = tweet.sentiment?.toLowerCase() || "neutral";
            let emoji = '➡️';
            if (label === 'bullish' || label === 'positive') {
              label = 'bullish';
              emoji = '🤑';
            } else if (label === 'bearish' || label === 'negative') {
              label = 'bearish';
              emoji = '📉';
            }
            // Format percentage
            let percent = tweet.sentiment_score !== undefined && tweet.sentiment_score !== null
              ? Math.round(Math.abs(tweet.sentiment_score * 100))
              : 0;

            let sentimentDisplay = "";
            if (label === "bullish" || label === "bearish") {
              sentimentDisplay = `${percent}% ${label.charAt(0).toUpperCase() + label.slice(1)}`;
            } else {
              sentimentDisplay = `0% Neutral`;
            }
            return (
            <div
              key={tweet.id}
              className="border-b border-gray-200 dark:border-gray-700 pb-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200 rounded-lg p-3"
              onClick={handleTweetClick}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-1">
                  <p className="text-gray-800 dark:text-gray-200">{tweet.text}</p>
                  <div className="flex flex-wrap justify-between items-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                    <div className="flex items-center space-x-2">
                        <span className="text-lg">{emoji}</span>
                      <span
                        className="text-xs px-2 py-1 font-semibold"
                        style={{
                          backgroundColor:
                              label === 'bullish'
                              ? 'rgba(16, 185, 129, 0.1)'
                                : label === 'bearish'
                                ? 'rgba(239, 68, 68, 0.1)'
                                : 'rgba(156, 163, 175, 0.1)',
                          color:
                              label === 'bullish'
                              ? '#10b981'
                                : label === 'bearish'
                                ? '#ef4444'
                                : '#9ca3af',
                          display: 'inline-block',
                          minWidth: 48,
                          minHeight: 24,
                          textAlign: 'center',
                          clipPath:
                            'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
                          WebkitClipPath:
                            'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)',
                        }}
                      >
                          {sentimentDisplay}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span>{new Date(tweet.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            );
          })
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No news available at the moment.</p>
        )}
      </div>
      <div className="mt-4 text-xs text-gray-400 dark:text-gray-500 text-center">
        Last updated: {lastUpdate.toLocaleTimeString()} &middot; Click any tweet to view on X (Twitter)
      </div>
    </div>
  );

  // Expanded overlay
  if (isExpanded) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center" onClick={() => setIsExpanded(false)}>
        <div
          ref={cardRef}
          className={`relative shadow-xl transition-all duration-300 ease-out cursor-pointer w-full max-w-4xl max-h-[90vh]`}
          style={{ minHeight: 180, minWidth: 320, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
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
        style={{ minHeight: 180, minWidth: 320, transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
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
