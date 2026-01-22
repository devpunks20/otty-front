import { ReactNode, useEffect, useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  showClose?: boolean;
  className?: string;
  bottomSheet?: boolean; // Force bottom sheet on all screens
}

export function Modal({
  isOpen,
  onClose,
  children,
  showClose = true,
  className = '',
  bottomSheet = false,
}: ModalProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const useBottomSheet = bottomSheet || isMobile;

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div
        className={`
          relative bg-white shadow-modal w-full
          ${useBottomSheet 
            ? 'rounded-t-3xl max-h-[85vh] animate-slide-up pb-20' 
            : 'rounded-3xl max-w-md mx-4 animate-scale-in'
          }
          p-5 md:p-6
          ${className}
        `}
      >
        {/* Drag handle for mobile bottom sheet */}
        {useBottomSheet && (
          <div className="flex justify-center mb-3">
            <div className="w-10 h-1 bg-gray-300 rounded-full" />
          </div>
        )}
        
        {showClose && (
          <button
            onClick={onClose}
            className="absolute top-2 right-2 w-10 h-10 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 active:scale-95 text-2xl transition-all"
          >
            ×
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
