'use client';

import { useEffect, useState } from 'react';

interface MobileMessageProps {
  theme: {
    primary: string;
    primaryGlow: string;
  };
}

export default function MobileMessage({ theme }: MobileMessageProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
      <div className="bg-gray-900 rounded-lg p-8 mx-4 text-center max-w-md">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">
            <span style={{ color: theme.primary, textShadow: `0 0 4px ${theme.primaryGlow}, 0 0 8px ${theme.primaryGlow}` }}>Hy</span>
            <span style={{ color: 'white', textShadow: 'none' }}>per</span>
            <span style={{ color: theme.primary, textShadow: `0 0 4px ${theme.primaryGlow}, 0 0 8px ${theme.primaryGlow}` }}> Int</span>
            <span style={{ color: 'white', textShadow: 'none' }}>el</span>
          </h1>
          <p className="text-gray-400 text-sm">by TRIFECTA</p>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          
          <h2 className="text-xl font-semibold text-white mb-2">
            Mobile Version Coming Soon
          </h2>
          
          <p className="text-gray-300 text-sm leading-relaxed">
            We're working on a mobile-friendly version of the dashboard. 
            For the best experience, please visit us on desktop or tablet.
          </p>
          
          <div className="mt-6 pt-4 border-t border-gray-700">
            <p className="text-gray-400 text-xs">
              Current features: Real-time crypto data, sentiment analysis, and market insights
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 