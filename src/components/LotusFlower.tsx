import React from 'react';

interface LotusFlowerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

const LotusFlower = ({ size = 'md', showText = true, className = '' }: LotusFlowerProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-3xl'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Lotus Flower Icon */}
      <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Gradient Definitions */}
          <defs>
            <linearGradient id="lotusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="50%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
            <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="100%" stopColor="#f43f5e" />
            </radialGradient>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Outer Petals Layer */}
          <g transform="translate(50,50)" filter="url(#softGlow)">
            {/* Outer petals */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, index) => (
              <ellipse
                key={`outer-${index}`}
                cx="0"
                cy="-18"
                rx="6"
                ry="15"
                fill="url(#lotusGradient)"
                opacity="0.8"
                transform={`rotate(${angle})`}
              />
            ))}
            
            {/* Middle petals */}
            {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((angle, index) => (
              <ellipse
                key={`middle-${index}`}
                cx="0"
                cy="-13"
                rx="4"
                ry="11"
                fill="url(#lotusGradient)"
                opacity="0.9"
                transform={`rotate(${angle})`}
              />
            ))}
            
            {/* Inner petals */}
            {[0, 60, 120, 180, 240, 300].map((angle, index) => (
              <ellipse
                key={`inner-${index}`}
                cx="0"
                cy="-8"
                rx="3"
                ry="7"
                fill="url(#lotusGradient)"
                opacity="1"
                transform={`rotate(${angle})`}
              />
            ))}
            
            {/* Center */}
            <circle
              cx="0"
              cy="0"
              r="4"
              fill="url(#centerGradient)"
            />
            
            {/* Center dots */}
            <circle cx="0" cy="-1" r="0.8" fill="#f59e0b" opacity="0.8" />
            <circle cx="-1" cy="0.5" r="0.6" fill="#f59e0b" opacity="0.6" />
            <circle cx="1" cy="0.5" r="0.6" fill="#f59e0b" opacity="0.6" />
          </g>
        </svg>
      </div>

      {/* Text */}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-amber-600 bg-clip-text text-transparent ${textSizeClasses[size]}`}>
            Ana Carolina
          </span>
          {size !== 'sm' && (
            <span className={`text-muted-foreground font-light ${size === 'xl' ? 'text-lg' : size === 'lg' ? 'text-sm' : 'text-xs'}`}>
              Estética Premium
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default LotusFlower;