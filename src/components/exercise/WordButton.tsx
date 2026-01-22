interface WordButtonProps {
  word: string;
  isSelected?: boolean;
  isDisabled?: boolean;
  onClick?: () => void;
}

export function WordButton({ word, isSelected, isDisabled, onClick }: WordButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={`
        px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all
        ${isSelected
          ? 'bg-gray-100 border-gray-300 text-gray-700'
          : 'bg-white border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
        }
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {word}
    </button>
  );
}
