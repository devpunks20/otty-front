import { useState } from 'react';
import { Card } from '@/components/ui';

interface SignCardProps {
  id: number;
  text: string;
  imageUrl: string;
  videoUrl?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onOpenVideo?: () => void;
}

export function SignCard({
  id,
  text,
  imageUrl,
  videoUrl,
  isFavorite = false,
  onToggleFavorite,
  onOpenVideo,
}: SignCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.();
  };

  const handleCardClick = () => {
    if (videoUrl && onOpenVideo) {
      onOpenVideo();
    }
  };

  return (
    <Card 
      padding="sm" 
      className="relative cursor-pointer hover:shadow-lg transition-all"
      style={{
        transform: isHovered ? 'scale(1.02)' : 'scale(1)',
        transition: 'transform 0.15s ease-out'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      {/* Favorite Button */}
      <button
        onClick={handleFavoriteClick}
        className="absolute top-2 right-2 z-[5] text-lg hover:scale-125 transition-transform"
      >
        {isFavorite ? '❤️' : '🤍'}
      </button>

      {/* Play indicator */}
      {videoUrl && (
        <div className="absolute top-2 left-2 z-[5] bg-black/50 rounded-full w-6 h-6 flex items-center justify-center">
          <span className="text-white text-xs">▶</span>
        </div>
      )}

      {/* Image */}
      <div className="aspect-square bg-gray-100 rounded-xl mb-2 overflow-hidden">
        <img
          src={imageUrl}
          alt={text}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Sign';
          }}
        />
      </div>

      {/* Text */}
      <p className="text-center text-sm font-medium text-gray-700">{text}</p>
    </Card>
  );
}
