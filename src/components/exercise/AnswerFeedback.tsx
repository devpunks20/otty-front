import { Button } from '@/components/ui';

interface AnswerFeedbackProps {
  isCorrect: boolean;
  correctAnswer?: string;
  onContinue: () => void;
}

export function AnswerFeedback({ isCorrect, correctAnswer, onContinue }: AnswerFeedbackProps) {
  return (
    <div
      className={`
        fixed bottom-0 left-0 right-0 p-6
        ${isCorrect ? 'bg-success-light' : 'bg-danger-light'}
      `}
    >
      <div className="max-w-md mx-auto">
        <div className="flex items-center gap-2 mb-4">
          <span className={`text-2xl ${isCorrect ? 'text-primary' : 'text-danger'}`}>
            {isCorrect ? '✓' : '✗'}
          </span>
          <span className={`font-bold ${isCorrect ? 'text-primary' : 'text-danger'}`}>
            {isCorrect ? 'AMAZING!' : 'OOPS, TRY AGAIN..'}
          </span>
        </div>

        {!isCorrect && correctAnswer && (
          <div className="bg-white rounded-xl p-3 mb-4 text-center">
            <p className="text-sm text-gray-400 mb-1">The correct answer:</p>
            <p className="font-bold text-gray-700">{correctAnswer}</p>
          </div>
        )}

        <Button
          fullWidth
          variant={isCorrect ? 'primary' : 'danger'}
          onClick={onContinue}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
