import { useState, useEffect } from 'react';
import { SearchBar, CategoryFilter, SignCard, VideoGalleryModal } from '@/components/dictionary';
import { getCategories, getCategoryWords } from '@/services/api';
import type { ApiCategory, ApiWord } from '@/types';

export function Dictionary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [words, setWords] = useState<ApiWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  
  // Video Gallery Modal state
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // Load categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await getCategories();
        setCategories(response.data);
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    }
    loadCategories();
  }, []);

  // Load words when category changes
  useEffect(() => {
    async function loadWords() {
      setIsLoading(true);
      
      try {
        if (selectedCategoryId === 'all') {
          // Load words from ALL categories in parallel
          const allWordsPromises = categories.map(cat => 
            getCategoryWords(cat.id).catch(() => ({ words: [] }))
          );
          
          const results = await Promise.all(allWordsPromises);
          
          // Combine all words and remove duplicates by id
          const allWords: ApiWord[] = [];
          const seenIds = new Set<number>();
          
          results.forEach(response => {
            response.words.forEach(word => {
              if (!seenIds.has(word.id)) {
                seenIds.add(word.id);
                allWords.push(word);
              }
            });
          });
          
          // Sort alphabetically by name
          allWords.sort((a, b) => a.name.localeCompare(b.name));
          setWords(allWords);
        } else {
          // Load words from selected category
          const response = await getCategoryWords(selectedCategoryId);
          setWords(response.words);
        }
      } catch (error) {
        console.error('Failed to load words:', error);
        setWords([]);
      } finally {
        setIsLoading(false);
      }
    }
    
    // Only load if we have categories (needed for "all")
    if (selectedCategoryId === 'all' && categories.length === 0) {
      return;
    }
    
    loadWords();
  }, [selectedCategoryId, categories]);

  const toggleFavorite = (wordId: number) => {
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(wordId)) {
        newSet.delete(wordId);
      } else {
        newSet.add(wordId);
      }
      return newSet;
    });
  };

  const filteredWords = words.filter((word) =>
    word.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categoryNames = ['All signs', ...categories.map(c => c.name)];
  const selectedCategoryName = selectedCategoryId === 'all'
    ? 'All signs'
    : categories.find(c => c.id === selectedCategoryId)?.name || 'All signs';

  const handleCategoryChange = (name: string) => {
    if (name === 'All signs') {
      setSelectedCategoryId('all');
    } else {
      const cat = categories.find(c => c.name === name);
      if (cat) setSelectedCategoryId(cat.id);
    }
  };

  // Video Gallery Modal handlers
  const handleOpenVideo = (index: number) => {
    setCurrentVideoIndex(index);
    setIsVideoModalOpen(true);
  };

  const handleCloseVideo = () => {
    setIsVideoModalOpen(false);
  };

  const handlePrevVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(prev => prev - 1);
    }
  };

  const handleNextVideo = () => {
    if (currentVideoIndex < filteredWords.length - 1) {
      setCurrentVideoIndex(prev => prev + 1);
    }
  };

  return (
    <div className="p-3 md:p-6 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 md:mb-4 gap-2">
        <div className="flex-1">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <button className="ml-2 md:ml-4 text-xl md:text-2xl text-red-500 hover:scale-110 active:scale-95 transition-transform">
          ❤️
        </button>
      </div>

      {/* Category Filter - horizontal scroll on mobile */}
      <div className="mb-3 md:mb-4 -mx-3 px-3 overflow-x-auto scrollbar-hide">
        <CategoryFilter
          categories={categoryNames}
          selected={selectedCategoryName}
          onChange={handleCategoryChange}
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div>
        </div>
      )}

      {/* Signs Grid - responsive */}
      {!isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-3">
          {filteredWords.map((word, index) => (
            <div 
              key={word.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 0.02}s` }}
            >
              <SignCard
                id={word.id}
                text={word.name}
                imageUrl={word.image_url}
                videoUrl={word.video_url}
                isFavorite={favorites.has(word.id)}
                onToggleFavorite={() => toggleFavorite(word.id)}
                onOpenVideo={() => handleOpenVideo(index)}
              />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredWords.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No signs found
        </div>
      )}

      {/* Video Gallery Modal */}
      <VideoGalleryModal
        isOpen={isVideoModalOpen}
        words={filteredWords}
        currentIndex={currentVideoIndex}
        onClose={handleCloseVideo}
        onPrev={handlePrevVideo}
        onNext={handleNextVideo}
      />
    </div>
  );
}
