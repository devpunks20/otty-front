interface ProfileStatsProps {
  signs: number;
  stars: number;
}

export function ProfileStats({ signs, stars }: ProfileStatsProps) {
  return (
    <div className="flex gap-4">
      <div className="flex-1 bg-secondary/10 rounded-2xl p-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-2xl">✌️</span>
          <span className="text-3xl font-bold text-gray-700">{signs}</span>
        </div>
        <p className="text-sm text-gray-500">Signs</p>
      </div>
      
      <div className="flex-1 bg-yellow/10 rounded-2xl p-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-2xl">⭐</span>
          <span className="text-3xl font-bold text-gray-700">{stars}</span>
        </div>
        <p className="text-sm text-gray-500">Stars</p>
      </div>
    </div>
  );
}
