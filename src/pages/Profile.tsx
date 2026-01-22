import { useState } from 'react';
import { useApp } from '@/context';

export function Profile() {
  const { user, setUser, categories } = useApp();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editedName, setEditedName] = useState(user.name);

  const handleSave = () => {
    setUser({ ...user, name: editedName });
    setIsSettingsOpen(false);
  };

  const handleOpenSettings = () => {
    setEditedName(user.name);
    setIsSettingsOpen(true);
  };

  // Calculate completed categories
  const completedCategories = categories.filter(c => c.status === 'completed').length;
  const totalCategories = categories.length;

  // Calculate total words learned (from completed categories)
  const totalWordsLearned = categories
    .filter(c => c.status === 'completed')
    .reduce((sum, c) => sum + c.wordsCount, 0);

  // Calculate in-progress words
  const inProgressWords = categories
    .filter(c => c.status === 'active' && c.progress && c.progress > 0)
    .reduce((sum, c) => sum + Math.round((c.progress || 0) / 100 * c.wordsCount), 0);

  return (
    <div className="h-full overflow-y-auto" style={{ backgroundColor: '#FAFAFA' }}>
      {/* Header Background with gradient */}
      <div 
        className="relative h-32 md:h-40"
        style={{ 
          background: 'linear-gradient(135deg, #58CC02 0%, #7ED321 50%, #A8E063 100%)'
        }}
      >
        <button 
          onClick={handleOpenSettings}
          className="absolute top-3 md:top-4 right-3 md:right-4 w-9 md:w-10 h-9 md:h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 active:scale-95 transition-all"
        >
          <span className="text-white text-lg md:text-xl">⚙️</span>
        </button>
        
        {/* Decorative circles */}
        <div className="absolute top-4 md:top-6 left-4 md:left-8 w-12 md:w-16 h-12 md:h-16 bg-white/10 rounded-full" />
        <div className="absolute bottom-3 md:bottom-4 right-12 md:right-16 w-8 md:w-10 h-8 md:h-10 bg-white/10 rounded-full" />
      </div>

      <div className="px-4 md:px-6 pb-8 max-w-xl mx-auto -mt-12 md:-mt-16 relative z-10 animate-fade-in">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-4 md:mb-6">
          <div 
            className="w-20 md:w-28 h-20 md:h-28 rounded-full border-4 border-white shadow-xl overflow-hidden mb-2 md:mb-3"
            style={{ backgroundColor: '#E5E5E5' }}
          >
            {user.avatar ? (
              <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl md:text-5xl bg-gradient-to-br from-blue-100 to-blue-200">
                👤
              </div>
            )}
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">{user.name}</h1>
          <p className="text-gray-400 text-xs md:text-sm">@{user.username}</p>
        </div>

        {/* Main Stats Row - 4 cards */}
        <div className="grid grid-cols-2 gap-2 md:gap-3 mb-4 md:mb-5">
          {/* Signs Learned */}
          <div 
            className="rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3 active:scale-95 transition-transform"
            style={{ 
              backgroundColor: '#FFF5E6',
              border: '2px solid #FFE0B2'
            }}
          >
            <span className="text-2xl md:text-3xl">🍪</span>
            <div>
              <span className="text-xl md:text-2xl font-bold text-gray-800">{user.stats.signs}</span>
              <p className="text-[10px] md:text-xs text-gray-500 font-medium">Signs learned</p>
            </div>
          </div>
          
          {/* Stars */}
          <div 
            className="rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3 active:scale-95 transition-transform"
            style={{ 
              backgroundColor: '#FFFDE7',
              border: '2px solid #FFF59D'
            }}
          >
            <span className="text-2xl md:text-3xl">⭐</span>
            <div>
              <span className="text-xl md:text-2xl font-bold text-gray-800">{user.stats.stars}</span>
              <p className="text-[10px] md:text-xs text-gray-500 font-medium">Stars earned</p>
            </div>
          </div>

          {/* Hearts */}
          <div 
            className="rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3 active:scale-95 transition-transform"
            style={{ 
              backgroundColor: '#FCE4EC',
              border: '2px solid #F8BBD9'
            }}
          >
            <span className="text-2xl md:text-3xl">❤️</span>
            <div>
              <span className="text-xl md:text-2xl font-bold text-gray-800">{user.stats.hearts}</span>
              <p className="text-[10px] md:text-xs text-gray-500 font-medium">Hearts</p>
            </div>
          </div>

          {/* Streak */}
          <div 
            className="rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3 active:scale-95 transition-transform"
            style={{ 
              backgroundColor: '#FFF3E0',
              border: '2px solid #FFCC80'
            }}
          >
            <span className="text-2xl md:text-3xl">🔥</span>
            <div>
              <span className="text-xl md:text-2xl font-bold" style={{ color: '#FF6D00' }}>{user.stats.streak}</span>
              <p className="text-[10px] md:text-xs text-gray-500 font-medium">Day streak</p>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <div 
          className="rounded-xl md:rounded-2xl p-4 md:p-5 mb-4 md:mb-5"
          style={{ 
            backgroundColor: '#E8F5E9',
            border: '2px solid #C8E6C9'
          }}
        >
          <h3 className="font-bold text-gray-700 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
            📊 Learning Progress
          </h3>
          
          <div className="flex justify-around">
            {/* Categories Completed */}
            <div className="text-center">
              <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-1 md:mb-2 rounded-full flex items-center justify-center" style={{ backgroundColor: '#58CC02' }}>
                <span className="text-white text-lg md:text-xl font-bold">{completedCategories}</span>
              </div>
              <p className="text-[10px] md:text-xs text-gray-600 font-medium">Categories<br/>completed</p>
              <p className="text-[10px] md:text-xs text-gray-400">of {totalCategories}</p>
            </div>

            {/* Total Words */}
            <div className="text-center">
              <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-1 md:mb-2 rounded-full flex items-center justify-center" style={{ backgroundColor: '#2196F3' }}>
                <span className="text-white text-lg md:text-xl font-bold">{totalWordsLearned + inProgressWords}</span>
              </div>
              <p className="text-[10px] md:text-xs text-gray-600 font-medium">Words<br/>practiced</p>
            </div>

            {/* Best Streak */}
            <div className="text-center">
              <div className="w-12 md:w-16 h-12 md:h-16 mx-auto mb-1 md:mb-2 rounded-full flex items-center justify-center" style={{ backgroundColor: '#FF9800' }}>
                <span className="text-white text-lg md:text-xl font-bold">{user.stats.bestStreak}</span>
              </div>
              <p className="text-[10px] md:text-xs text-gray-600 font-medium">Best<br/>streak</p>
            </div>
          </div>
        </div>

        {/* Achievements Card */}
        <div 
          className="rounded-xl md:rounded-2xl p-4 md:p-5"
          style={{ 
            backgroundColor: '#F3E5F5',
            border: '2px solid #E1BEE7'
          }}
        >
          <h3 className="font-bold text-gray-700 mb-3 md:mb-4 flex items-center gap-2 text-sm md:text-base">
            🏆 Achievements
          </h3>
          
          <div className="grid grid-cols-4 gap-2 md:gap-3">
            {/* First Sign */}
            <div className="text-center">
              <div 
                className="w-10 md:w-12 h-10 md:h-12 mx-auto mb-1 rounded-lg md:rounded-xl flex items-center justify-center transition-transform hover:scale-110"
                style={{ 
                  backgroundColor: user.stats.signs >= 1 ? '#FFD700' : '#E0E0E0',
                  opacity: user.stats.signs >= 1 ? 1 : 0.5
                }}
              >
                <span className="text-xl md:text-2xl">🤟</span>
              </div>
              <p className="text-[9px] md:text-[10px] text-gray-500">First sign</p>
            </div>

            {/* 10 Signs */}
            <div className="text-center">
              <div 
                className="w-10 md:w-12 h-10 md:h-12 mx-auto mb-1 rounded-lg md:rounded-xl flex items-center justify-center transition-transform hover:scale-110"
                style={{ 
                  backgroundColor: user.stats.signs >= 10 ? '#FFD700' : '#E0E0E0',
                  opacity: user.stats.signs >= 10 ? 1 : 0.5
                }}
              >
                <span className="text-xl md:text-2xl">🎯</span>
              </div>
              <p className="text-[9px] md:text-[10px] text-gray-500">10 signs</p>
            </div>

            {/* First Category */}
            <div className="text-center">
              <div 
                className="w-10 md:w-12 h-10 md:h-12 mx-auto mb-1 rounded-lg md:rounded-xl flex items-center justify-center transition-transform hover:scale-110"
                style={{ 
                  backgroundColor: completedCategories >= 1 ? '#FFD700' : '#E0E0E0',
                  opacity: completedCategories >= 1 ? 1 : 0.5
                }}
              >
                <span className="text-xl md:text-2xl">📚</span>
              </div>
              <p className="text-[9px] md:text-[10px] text-gray-500">1st course</p>
            </div>

            {/* 3 Day Streak */}
            <div className="text-center">
              <div 
                className="w-10 md:w-12 h-10 md:h-12 mx-auto mb-1 rounded-lg md:rounded-xl flex items-center justify-center transition-transform hover:scale-110"
                style={{ 
                  backgroundColor: user.stats.bestStreak >= 3 ? '#FFD700' : '#E0E0E0',
                  opacity: user.stats.bestStreak >= 3 ? 1 : 0.5
                }}
              >
                <span className="text-xl md:text-2xl">🔥</span>
              </div>
              <p className="text-[9px] md:text-[10px] text-gray-500">3 day streak</p>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Bottom Sheet Modal */}
      {isSettingsOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/50 z-[55]"
            onClick={() => setIsSettingsOpen(false)}
          />
          
          {/* Bottom Sheet */}
          <div 
            className="fixed bottom-0 left-0 right-0 bg-white z-[60] p-6 pb-24"
            style={{
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              maxHeight: '80vh',
              animation: 'slideUp 0.3s ease-out'
            }}
          >
            {/* Close button */}
            <button 
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl"
            >
              ✕
            </button>

            {/* Avatar with upload icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div 
                  className="w-20 h-20 rounded-full border-2 border-gray-200 overflow-hidden"
                  style={{ backgroundColor: '#E5E5E5' }}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl bg-blue-100">
                      👤
                    </div>
                  )}
                </div>
                {/* Upload icon overlay */}
                <div 
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center cursor-pointer hover:bg-gray-200"
                >
                  <span className="text-sm">⬆️</span>
                </div>
              </div>
            </div>

            {/* Name Input */}
            <div className="mb-4">
              <label className="block text-xs text-gray-400 mb-1 ml-1">Name</label>
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:border-primary"
                placeholder="Enter your name"
              />
            </div>

            {/* Username Display (readonly) */}
            <div className="mb-6">
              <label className="block text-xs text-gray-400 mb-1 ml-1">Username</label>
              <input
                type="text"
                value={user.username}
                readOnly
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-gray-500 bg-gray-50 cursor-not-allowed"
              />
            </div>

            {/* Continue Button */}
            <button
              onClick={handleSave}
              className="w-full py-4 rounded-xl font-bold text-white uppercase tracking-wide"
              style={{
                backgroundColor: '#58CC02',
                boxShadow: '0px 4px 0px #4BB000'
              }}
            >
              Continue
            </button>
          </div>

          {/* Animation keyframes */}
          <style>{`
            @keyframes slideUp {
              from {
                transform: translateY(100%);
              }
              to {
                transform: translateY(0);
              }
            }
          `}</style>
        </>
      )}
    </div>
  );
}
