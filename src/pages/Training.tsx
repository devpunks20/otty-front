import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context';
import { ModuleCard, ModuleModal, PromoCard } from '@/components/training';
import type { Category } from '@/types';

export function Training() {
  const navigate = useNavigate();
  const { categories, isLoading } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  // Group categories by type for better organization
  const alphabetCategories = categories.filter(c => c.name.toLowerCase().includes('alphabet'));
  const otherCategories = categories.filter(c => !c.name.toLowerCase().includes('alphabet'));

  return (
    <div className="h-full overflow-y-auto py-4 md:py-6 px-3 md:px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Promo Card */}
        <div className="flex justify-center mb-6 md:mb-8 px-2">
          <PromoCard />
        </div>

        {/* Alphabet Section */}
        {alphabetCategories.length > 0 && (
          <div className="mb-6 md:mb-8">
            <h2 className="text-base md:text-lg font-bold text-gray-700 mb-3 md:mb-4 px-2">
              📝 Alphabet
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 md:gap-4">
              {alphabetCategories.map((category, index) => (
                <div 
                  key={category.id} 
                  className="flex justify-center"
                >
                  <ModuleCard
                    category={category}
                    onClick={() => handleModuleClick(category)}
                    animationDelay={index * 100} // 100ms delay between each card
                  />
                </div>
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
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 md:gap-4">
              {otherCategories.map((category, index) => (
                <div 
                  key={category.id} 
                  className="flex justify-center"
                >
                  <ModuleCard
                    category={category}
                    onClick={() => handleModuleClick(category)}
                    animationDelay={(alphabetCategories.length + index) * 100} // Continue delay from alphabet
                  />
                </div>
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
