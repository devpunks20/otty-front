import { useState } from 'react';

export function PromoCard() {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  return (
    <div
      className="w-full max-w-[280px] md:max-w-[300px] relative flex flex-col items-center pt-4"
      style={{
        height: '170px',
        background: '#DFFFE1',
        boxShadow: '0px 5px 0px #C6EAC2',
        borderRadius: '18px',
      }}
    >
      {/* Decorative stars */}
      <svg 
        className="absolute left-4 md:left-6 top-3 w-3 h-3 md:w-4 md:h-4"
        viewBox="0 0 20 20" 
        fill="none"
      >
        <path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8L10 0Z" fill="#FFFFFF"/>
      </svg>
      <svg 
        className="absolute right-3 md:right-4 top-8 md:top-9 w-3 h-3 md:w-4 md:h-4"
        viewBox="0 0 20 20" 
        fill="none"
      >
        <path d="M10 0L12 8L20 10L12 12L10 20L8 12L0 10L8 8L10 0Z" fill="#FFFFFF"/>
      </svg>

      {/* Otter image */}
      <img 
        src="/images/otter-heart.png" 
        alt="Otty with heart"
        className="w-16 md:w-20 h-auto -mt-8 md:-mt-8"
      />

      {/* Text */}
      <p className="font-bold text-xs md:text-sm text-center text-black max-w-[200px] md:max-w-[240px] mt-1 px-2">
        Unlock all features and reach new learning milestones!
      </p>

      {/* Button with animation */}
      <button
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => { setIsHovered(false); setIsPressed(false); }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => { setIsPressed(false); setIsHovered(false); }}
        className="w-[85%] md:w-[260px] h-9 md:h-10 rounded-xl md:rounded-[14px] mt-2 md:mt-3 cursor-pointer uppercase font-semibold text-white text-xs md:text-sm tracking-wide"
        style={{
          background: isHovered ? '#4CAD02' : '#58CC02',
          border: '2px solid #58CC02',
          boxShadow: isPressed ? 'none' : '0px 4px 0px #4BB000',
          transform: isPressed ? 'translateY(4px)' : 'translateY(0)',
          transition: 'all 0.1s ease-out'
        }}
      >
        START TRIAL
      </button>
    </div>
  );
}
