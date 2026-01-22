import { Card } from '@/components/ui';

interface StreakCardProps {
  currentStreak: number;
  bestStreak: number;
  weekProgress: boolean[];
}

const weekDays = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];

export function StreakCard({ currentStreak, bestStreak, weekProgress }: StreakCardProps) {
  return (
    <Card className="bg-peach/30">
      <h3 className="font-bold text-gray-700 mb-4">Statistics</h3>
      
      <div className="flex flex-col items-center mb-4">
        <span className="text-4xl mb-2">🔥</span>
        <span className="text-4xl font-bold text-warning">{currentStreak}</span>
        <span className="text-sm text-gray-500">Daily Streak</span>
      </div>

      {/* Week Progress */}
      <div className="flex justify-center gap-2 mb-4">
        {weekDays.map((day, index) => (
          <div key={day} className="flex flex-col items-center gap-1">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs
                ${weekProgress[index] 
                  ? 'bg-primary text-white' 
                  : 'bg-peach text-gray-400'
                }`}
            >
              {weekProgress[index] ? '✓' : ''}
            </div>
            <span className="text-xs text-gray-400">{day}</span>
          </div>
        ))}
      </div>

      {/* Stats Row */}
      <div className="flex justify-center gap-8">
        <div className="text-center">
          <div className="flex items-center gap-1">
            <span>🔥</span>
            <span className="font-bold text-gray-700">{currentStreak}</span>
          </div>
          <p className="text-xs text-gray-400">Current streak</p>
        </div>
        <div className="text-center">
          <div className="flex items-center gap-1">
            <span>🔥</span>
            <span className="font-bold text-gray-700">{bestStreak}</span>
          </div>
          <p className="text-xs text-gray-400">Best streak</p>
        </div>
      </div>
    </Card>
  );
}
