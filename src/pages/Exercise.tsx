import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, ProgressBar } from '@/components/ui';
import { getCategoryWordsWithExercises, startCategory, completeWord } from '@/services/api';
import { useApp } from '@/context';
import type { ApiWord } from '@/types';

export function Exercise() {
  const navigate = useNavigate();
  const { id: categoryId } = useParams();
  const { addStars, addSigns, refreshCategories } = useApp();
  
  const [words, setWords] = useState<ApiWord[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [completedWords, setCompletedWords] = useState<Set<number>>(new Set());
  const categoryStarted = useRef(false);

  // Load exercises from API and start category
  useEffect(() => {
    async function loadExercises() {
      if (!categoryId) return;
      
      setIsLoading(true);
      try {
        const response = await getCategoryWordsWithExercises(parseInt(categoryId));
        setWords(response.words);
        
        // Start category progress tracking
        if (!categoryStarted.current && response.words.length > 0) {
          categoryStarted.current = true;
          try {
            await startCategory(parseInt(categoryId), response.words.length);
          } catch (err) {
            console.error('Failed to start category progress:', err);
          }
        }
      } catch (error) {
        console.error('Failed to load exercises:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadExercises();
  }, [categoryId]);

  const currentWord = words[currentWordIndex];
  const currentExercise = currentWord?.exercises?.[currentExerciseIndex];
  
  // Calculate total exercises for progress
  const totalExercises = words.reduce((sum, w) => sum + (w.exercises?.length || 0), 0);
  const completedExercises = words.slice(0, currentWordIndex).reduce((sum, w) => sum + (w.exercises?.length || 0), 0) + currentExerciseIndex;

  // Memoize shuffled options - MUST be before any early returns to follow React hooks rules
  const shuffledOptions = useMemo(() => {
    if (!currentExercise) return [];
    
    const options = [currentExercise.name];
    if (currentExercise.incorrectAnswer) {
      options.push(currentExercise.incorrectAnswer);
    }
    // Shuffle using Fisher-Yates for consistent randomization
    const shuffled = [...options];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [currentWordIndex, currentExerciseIndex, currentExercise?.name, currentExercise?.incorrectAnswer]);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleCheckAnswer = async () => {
    if (!currentExercise || !selectedAnswer || !categoryId) return;
    
    const correct = selectedAnswer === currentExercise.name;
    setIsCorrect(correct);
    setShowFeedback(true);
    
    // If correct and this is the last exercise for this word, mark word as completed
    if (correct && currentWord) {
      const isLastExerciseForWord = !currentWord.exercises || currentExerciseIndex >= currentWord.exercises.length - 1;
      
      if (isLastExerciseForWord && !completedWords.has(currentWord.id)) {
        setCompletedWords(prev => new Set(prev).add(currentWord.id));
        
        try {
          const response = await completeWord(parseInt(categoryId));
          
          // Update local stats immediately for better UX
          addSigns(1);  // +1 sign learned
          addStars(5);  // +5 stars per word
          
          // If category completed, add bonus stars
          if (response.category_completed) {
            addStars(20);  // +20 bonus stars
          }
        } catch (err) {
          console.error('Failed to save word progress:', err);
        }
      }
    }
  };

  const handleContinue = async () => {
    setShowFeedback(false);
    setSelectedAnswer(null);
    
    // Move to next exercise
    if (currentWord?.exercises && currentExerciseIndex < currentWord.exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    } else if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setCurrentExerciseIndex(0);
    } else {
      // Finished all exercises - refresh categories to show updated progress
      await refreshCategories();
      navigate('/training');
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!currentWord || !currentExercise) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <p className="text-gray-500 mb-4">No exercises available for this category</p>
        <Button onClick={() => navigate('/training')}>Back to Training</Button>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-white ${showFeedback ? 'pb-40 md:pb-48' : ''}`}>
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 p-3 md:p-4 flex items-center gap-3 md:gap-4">
        <button
          onClick={handleBack}
          className="w-9 md:w-10 h-9 md:h-10 border-2 border-primary rounded-xl flex items-center justify-center text-primary hover:bg-primary/10 active:scale-95 transition-all text-lg md:text-xl"
        >
          ‹
        </button>
        <div className="flex-1">
          <ProgressBar
            current={completedExercises + 1}
            total={totalExercises}
            showText={false}
            size="sm"
          />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-3 md:px-4 py-4 md:py-6">
        {/* Title */}
        <h1 className="text-base md:text-lg font-medium text-gray-700 mb-3 md:mb-4">
          <span className="font-bold">What sign is this?</span>
        </h1>

        {/* Video or Image - responsive aspect ratio */}
        <div className="mb-4 md:mb-6 rounded-xl md:rounded-2xl overflow-hidden bg-gray-100">
          {currentExercise.videoURL ? (
            <video 
              key={currentExercise.videoURL}
              src={currentExercise.videoURL} 
              controls 
              autoPlay
              loop
              muted
              playsInline
              className="w-full aspect-square md:aspect-[4/5] object-cover"
              style={{ minHeight: '250px', maxHeight: '350px' }}
            />
          ) : (
            <img 
              src={currentExercise.imageURL} 
              alt={currentExercise.name}
              className="w-full aspect-square md:aspect-[4/5] object-cover"
              style={{ minHeight: '250px', maxHeight: '350px' }}
            />
          )}
        </div>

        {/* Answer Options */}
        <div className="flex flex-col gap-2 md:gap-3 mb-6 md:mb-8">
          {shuffledOptions.map((option) => (
            <button
              key={option}
              onClick={() => !showFeedback && handleAnswerSelect(option)}
              disabled={showFeedback}
              className={`
                w-full py-3 md:py-4 px-4 md:px-6 rounded-xl md:rounded-2xl font-bold text-base md:text-lg
                transition-all duration-150 ease-out
                ${selectedAnswer === option 
                  ? showFeedback
                    ? option === currentExercise.name
                      ? 'bg-green-100 border-2 border-green-500 text-green-700'
                      : 'bg-red-100 border-2 border-red-500 text-red-700'
                    : 'bg-primary/10 border-2 border-primary text-primary'
                  : 'bg-gray-100 border-2 border-gray-200 text-gray-700 hover:border-gray-300'
                }
                ${!showFeedback && selectedAnswer !== option ? 'hover:scale-[1.02] active:scale-[0.98]' : ''}
              `}
            >
              {option}
            </button>
          ))}
        </div>

        {/* Check Button */}
        {!showFeedback && (
          <Button
            fullWidth
            disabled={!selectedAnswer}
            onClick={handleCheckAnswer}
          >
            Check Answer
          </Button>
        )}
      </div>

      {/* Feedback */}
      {showFeedback && (
        <div 
          className={`fixed bottom-0 left-0 right-0 p-6 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}
        >
          <div className="max-w-md mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{isCorrect ? '🎉' : '😔'}</span>
              <div>
                <p className="text-white font-bold text-lg">
                  {isCorrect ? 'Correct!' : 'Not quite...'}
                </p>
                {!isCorrect && (
                  <p className="text-white/80 text-sm">
                    The correct answer is: {currentExercise.name}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={handleContinue}
              className="w-full py-4 rounded-2xl font-bold text-lg uppercase tracking-wide transition-all duration-200 active:scale-95"
              style={{
                backgroundColor: '#FFFFFF',
                color: isCorrect ? '#16a34a' : '#dc2626',
                boxShadow: isCorrect ? '0 4px 0 #15803d' : '0 4px 0 #b91c1c'
              }}
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
