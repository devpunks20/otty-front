import { createPortal } from 'react-dom';
import type { ApiWord } from '@/types';

interface VideoGalleryModalProps {
  isOpen: boolean;
  words: ApiWord[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function VideoGalleryModal({
  isOpen,
  words,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: VideoGalleryModalProps) {
  if (!isOpen || words.length === 0) return null;

  const currentWord = words[currentIndex];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < words.length - 1;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && hasPrev) onPrev();
    if (e.key === 'ArrowRight' && hasNext) onNext();
    if (e.key === 'Escape') onClose();
  };

  return createPortal(
    <div 
      className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-3 md:p-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div 
        className="bg-white rounded-2xl md:rounded-3xl overflow-hidden w-full max-w-md md:max-w-lg animate-scale-in flex flex-col"
        style={{ maxHeight: '90vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 md:p-5 border-b flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {/* Word name with icon */}
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white text-lg md:text-xl">🤟</span>
            </div>
            <div>
              <h3 className="font-bold text-xl md:text-2xl text-gray-800">{currentWord.name}</h3>
              <p className="text-xs md:text-sm text-gray-400">
                {currentIndex + 1} / {words.length}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 active:scale-95 transition-all"
          >
            <span className="text-xl">✕</span>
          </button>
        </div>

        {/* Video - taller */}
        <div className="relative bg-gray-100 flex-1 min-h-0">
          {currentWord.video_url ? (
            <video 
              key={currentWord.video_url} // Force re-render on change
              src={currentWord.video_url} 
              controls 
              autoPlay
              loop
              playsInline
              className="w-full h-full object-contain"
              style={{ minHeight: '300px', maxHeight: '50vh' }}
            />
          ) : (
            <img 
              src={currentWord.image_url}
              alt={currentWord.name}
              className="w-full h-full object-contain"
              style={{ minHeight: '300px', maxHeight: '50vh' }}
            />
          )}
        </div>

        {/* Navigation buttons */}
        <div className="p-4 md:p-5 border-t flex items-center justify-between gap-3 shrink-0">
          {/* Back button */}
          <button
            onClick={onPrev}
            disabled={!hasPrev}
            className={`
              flex-1 py-3 md:py-4 px-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base uppercase tracking-wide
              transition-all duration-200 flex items-center justify-center gap-2
              ${hasPrev 
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-[0.98]' 
                : 'bg-gray-50 text-gray-300 cursor-not-allowed'
              }
            `}
          >
            <span>←</span>
            <span>Back</span>
          </button>

          {/* Next button */}
          <button
            onClick={hasNext ? onNext : onClose}
            className={`
              flex-1 py-3 md:py-4 px-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base uppercase tracking-wide
              transition-all duration-200 flex items-center justify-center gap-2
              bg-primary text-white hover:bg-primary-dark active:scale-[0.98]
            `}
            style={{ boxShadow: '0px 4px 0px #4CAD02' }}
          >
            <span>{hasNext ? 'Continue' : 'Done'}</span>
            <span>{hasNext ? '→' : '✓'}</span>
          </button>
        </div>
      </div>

      {/* Side navigation arrows for desktop */}
      {hasPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 items-center justify-center text-2xl text-gray-700 hover:bg-white hover:scale-110 active:scale-95 transition-all shadow-lg"
        >
          ←
        </button>
      )}
      {hasNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 items-center justify-center text-2xl text-gray-700 hover:bg-white hover:scale-110 active:scale-95 transition-all shadow-lg"
        >
          →
        </button>
      )}
    </div>,
    document.body
  );
}
