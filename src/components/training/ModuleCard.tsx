import { useState, useEffect } from 'react';
import type { Category } from '@/types';

interface ModuleCardProps {
  category: Category;
  onClick?: () => void;
  animationDelay?: number; // delay in ms for staggered animation
}

export function ModuleCard({ category, onClick, animationDelay = 0 }: ModuleCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(true);
  const [animatedProgress, setAnimatedProgress] = useState(0);
  
  // Determine status based on progress
  const progress = category.progress || 0;
  const isNotStarted = progress === 0 && category.status !== 'completed';
  const isInProgress = progress > 0 && progress < 100 && category.status !== 'completed';
  const isCompleted = category.status === 'completed' || progress === 100;

  // Animate progress ring on mount
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsAnimating(false);
      // Animate the progress value
      const targetProgress = isCompleted ? 100 : progress;
      if (targetProgress > 0) {
        let current = 0;
        const step = targetProgress / 20; // 20 steps
        const interval = setInterval(() => {
          current += step;
          if (current >= targetProgress) {
            setAnimatedProgress(targetProgress);
            clearInterval(interval);
          } else {
            setAnimatedProgress(current);
          }
        }, 30);
        return () => clearInterval(interval);
      }
    }, animationDelay);
    return () => clearTimeout(timeout);
  }, [progress, isCompleted, animationDelay]);

  const scale = isPressed ? 0.95 : isHovered ? 1.05 : 1;
  
  // Responsive sizes - smaller on mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const containerWidth = isMobile ? 90 : 120;
  const containerHeight = isMobile ? 105 : 135;
  const size = isMobile ? 80 : 110;
  const strokeWidth = isMobile ? 6 : 8;
  const innerCircleSize = isMobile ? 50 : 70;
  const fontSize = isMobile ? 11 : 14;

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  // Use animated progress for visual display
  const displayProgress = isAnimating ? 0 : animatedProgress;
  const strokeDashoffset = circumference - (displayProgress / 100) * circumference;

  // Colors based on state
  const bgColor = isNotStarted ? '#F6F6F6' : '#DFF5CF';
  const progressColor = '#58CC02';
  const innerCircleColor = isNotStarted ? '#E5E5E5' : '#58CC02';
  const innerShadowColor = isNotStarted ? '#BDBDBD' : '#4BB000';
  const iconColor = isNotStarted ? '#BDBDBD' : '#FFFFFF';
  const labelColor = isNotStarted ? '#D4D5D2' : '#000000';

  return (
    <div 
      className="flex flex-col items-center"
      style={{ 
        width: `${containerWidth}px`, 
        height: `${containerHeight}px`,
        cursor: 'pointer',
        transform: `scale(${scale})`,
        transition: 'transform 0.15s ease-out'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setIsPressed(false); }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onClick={onClick}
    >
      {/* Module circle container */}
      <div 
        className="relative flex items-center justify-center"
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        {/* Loading spinner animation */}
        {isAnimating && (
          <svg 
            width={size} 
            height={size} 
            className="absolute animate-spin"
            style={{ animationDuration: '1.5s' }}
          >
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="#58CC02"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * 0.75}
              opacity={0.5}
            />
          </svg>
        )}
        
        {/* SVG Progress Ring */}
        <svg 
          width={size} 
          height={size} 
          className="absolute"
          style={{ 
            transform: 'rotate(-90deg)',
            opacity: isAnimating ? 0 : 1,
            transition: 'opacity 0.3s ease-out'
          }}
        >
          {/* Background fill circle */}
          <circle
            cx={center}
            cy={center}
            r={radius - 4}
            fill={bgColor}
            style={{
              transition: 'fill 0.3s ease-out'
            }}
          />
          
          {/* Background ring (track) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={isNotStarted ? '#E5E5E5' : '#DFF5CF'}
            strokeWidth={strokeWidth}
          />
          
          {/* Progress ring with animation */}
          {(isInProgress || isCompleted) && (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={progressColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ 
                transition: 'stroke-dashoffset 0.6s ease-out',
              }}
            />
          )}
        </svg>
        
        {/* Inner circle with pop-in animation */}
        <div 
          className="flex items-center justify-center z-10"
          style={{ 
            width: `${innerCircleSize}px`, 
            height: `${innerCircleSize}px`,
            borderRadius: '50%',
            backgroundColor: innerCircleColor,
            boxShadow: `0px ${isMobile ? 4 : 6}px 0px ${innerShadowColor}`,
            transform: isAnimating ? 'scale(0.8)' : 'scale(1)',
            opacity: isAnimating ? 0.5 : 1,
            transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out, background-color 0.3s ease-out'
          }}
        >
          {/* Icon with bounce animation */}
          <span 
            className={isMobile ? 'text-base' : 'text-xl'}
            style={{ 
              color: iconColor,
              transform: isAnimating ? 'scale(0)' : 'scale(1)',
              transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s'
            }}
          >
            {isCompleted ? '✓' : '⭐'}
          </span>
        </div>
      </div>
      
      {/* Label */}
      <p 
        className="text-center font-extrabold mt-1 truncate w-full px-1"
        style={{ 
          fontSize: `${fontSize}px`,
          lineHeight: '18px',
          color: labelColor
        }}
      >
        {category.name}
      </p>
    </div>
  );
}
