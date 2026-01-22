import { Modal, Button, ProgressBar } from '@/components/ui';
import type { Category } from '@/types';

interface ModuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: Category | null;
  onContinue: () => void;
}

export function ModuleModal({ isOpen, onClose, category, onContinue }: ModuleModalProps) {
  if (!category) return null;

  // Use progress from category (0-100) and wordsCount
  const progress = category.progress || 0;
  const totalWords = category.wordsCount || 0;
  const completedWords = Math.round((progress / 100) * totalWords);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col items-center text-center animate-fade-in">
        {/* Icon */}
        <div className="w-12 md:w-16 h-12 md:h-16 bg-primary rounded-full flex items-center justify-center text-2xl md:text-3xl text-white mb-3 md:mb-4">
          ⭐
        </div>

        {/* Title */}
        <h2 className="text-lg md:text-xl font-bold text-gray-700 uppercase tracking-wide mb-3 md:mb-4">
          {category.name}
        </h2>

        {/* Progress */}
        <div className="w-full mb-4 md:mb-6">
          <ProgressBar
            current={completedWords}
            total={totalWords}
            showText={false}
            size="sm"
          />
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-6 md:gap-8 mb-4 md:mb-6">
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-gray-700">
              {totalWords}
            </div>
            <div className="text-[10px] md:text-xs text-gray-400">Total cards</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-gray-700">
              {completedWords}
            </div>
            <div className="text-[10px] md:text-xs text-gray-400">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl md:text-3xl font-bold text-gray-700">{progress}%</div>
            <div className="text-[10px] md:text-xs text-gray-400">Progress</div>
          </div>
        </div>

        {/* Continue Button */}
        <Button fullWidth onClick={onContinue}>
          Continue
        </Button>
      </div>
    </Modal>
  );
}
