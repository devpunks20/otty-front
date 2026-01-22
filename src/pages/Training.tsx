import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context';
import { ModuleCard, ModuleModal, PromoCard, TaskCard } from '@/components/training';
import type { Category } from '@/types';

export function Training() {
  const navigate = useNavigate();
  const { categories, dailyTasks, isLoading } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [otterState, setOtterState] = useState<'idle' | 'hover' | 'click'>('idle');

  const handleModuleClick = (category: Category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleContinue = () => {
    if (selectedCategory) {
      setIsModalOpen(false);
      navigate(`/exercise/${selectedCategory.id}`);
    }
  };

  // Group categories by type for better organization
  const alphabetCategories = categories.filter(c => c.name.toLowerCase().includes('alphabet'));
  const otherCategories = categories.filter(c => !c.name.toLowerCase().includes('alphabet'));

  // Show loading while categories are being fetched
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          <p className="text-gray-500 font-medium">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto py-4 md:py-6 px-3 md:px-6">
      {/* Main Layout: Left content + Right Daily Tasks */}
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Left Column - Categories (shifted right with padding) */}
        <div className="flex-1 lg:pl-16 xl:pl-24">
          
          {/* Promo Card */}
          <div className="flex justify-center mb-6 md:mb-8">
            <PromoCard />
          </div>

          {/* Alphabet Section */}
          {alphabetCategories.length > 0 && (
            <div className="mb-6 md:mb-8">
              <h2 className="text-base md:text-lg font-bold text-gray-700 mb-3 md:mb-4 px-2">
                📝 Alphabet
              </h2>
              <div className="flex flex-wrap justify-center gap-3 md:gap-4">
                {alphabetCategories.map((category, index) => (
                  <ModuleCard
                    key={category.id}
                    category={category}
                    onClick={() => handleModuleClick(category)}
                    animationDelay={index * 100}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Other Categories */}
          {otherCategories.length > 0 && (
            <div className="mb-6 md:mb-8">
              <h2 className="text-base md:text-lg font-bold text-gray-700 mb-3 md:mb-4 px-2">
                📚 More Lessons
              </h2>
              <div className="flex flex-wrap justify-center gap-3 md:gap-4">
                {otherCategories.map((category, index) => (
                  <ModuleCard
                    key={category.id}
                    category={category}
                    onClick={() => handleModuleClick(category)}
                    animationDelay={(alphabetCategories.length + index) * 100}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {categories.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <p className="text-gray-500">No categories available</p>
            </div>
          )}
        </div>

        {/* Right Column - Daily Tasks (hidden on mobile, shown on lg+) */}
        <div className="hidden lg:block w-[400px] flex-shrink-0">
          <div className="sticky top-20">
            {/* Header with timer */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-700">Daily tasks</h2>
              <div className="flex items-center gap-1 text-gray-400 text-sm">
                <span>⏱</span>
                <span>13h</span>
              </div>
            </div>

            {/* Tasks List */}
            <div className="flex flex-col gap-3">
              {dailyTasks.map((task, index) => (
                <div 
                  key={task.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <TaskCard task={task} />
                </div>
              ))}
            </div>

            {/* Animated Otter */}
            <div className="mt-6 flex justify-center">
              <div
                className="cursor-pointer select-none"
                onMouseEnter={() => setOtterState('hover')}
                onMouseLeave={() => setOtterState('idle')}
                onMouseDown={() => setOtterState('click')}
                onMouseUp={() => setOtterState('hover')}
              >
                <img 
                  src="/images/otter-heart.png" 
                  alt="Otty cheering you on!"
                  className="w-32 h-auto transition-all duration-200"
                  style={{
                    animation: otterState === 'idle' 
                      ? 'otterFloat 3s ease-in-out infinite' 
                      : otterState === 'hover'
                      ? 'otterWiggle 0.5s ease-in-out infinite'
                      : 'otterJump 0.3s ease-out',
                    transform: otterState === 'click' ? 'scale(1.2)' : 'scale(1)',
                  }}
                />
                <p 
                  className="text-center text-sm font-medium mt-2 transition-all duration-200"
                  style={{
                    color: otterState === 'idle' ? '#9CA3AF' : otterState === 'hover' ? '#58CC02' : '#FFD700',
                  }}
                >
                  {otterState === 'idle' ? 'Keep going! 💪' : otterState === 'hover' ? "You're doing great! 🎉" : 'Woohoo! 🌟'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Daily Tasks - shown only on mobile/tablet */}
      <div className="lg:hidden mt-6 px-2">
        {/* Otter for mobile */}
        <div className="flex justify-center mb-4">
          <div
            className="cursor-pointer select-none"
            onTouchStart={() => setOtterState('click')}
            onTouchEnd={() => setOtterState('idle')}
          >
            <img 
              src="/images/otter-heart.png" 
              alt="Otty"
              className="w-24 h-auto"
              style={{
                animation: otterState === 'idle' 
                  ? 'otterFloat 3s ease-in-out infinite' 
                  : 'otterJump 0.3s ease-out',
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-700">🎯 Daily tasks</h2>
          <div className="flex items-center gap-1 text-gray-400 text-sm">
            <span>⏱</span>
            <span>13h</span>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {dailyTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      </div>

      {/* Module Modal */}
      <ModuleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        category={selectedCategory}
        onContinue={handleContinue}
      />
    </div>
  );
}
