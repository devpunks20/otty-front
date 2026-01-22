interface Medal {
  id: number;
  color: string;
  icon?: string;
  isUnlocked: boolean;
}

interface MedalListProps {
  medals: Medal[];
}

const defaultMedals: Medal[] = [
  { id: 1, color: 'bg-teal-400', icon: '⭐', isUnlocked: true },
  { id: 2, color: 'bg-yellow', icon: '⭐', isUnlocked: true },
  { id: 3, color: 'bg-pink', icon: '✓', isUnlocked: true },
  { id: 4, color: 'bg-secondary', isUnlocked: false },
];

export function MedalList({ medals = defaultMedals }: MedalListProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-700">
          Medals <span className="text-gray-400 font-normal">{medals.filter(m => m.isUnlocked).length}</span>
        </h3>
        <button className="text-gray-400">›</button>
      </div>
      
      <div className="flex gap-3">
        {medals.map((medal) => (
          <div
            key={medal.id}
            className={`
              w-14 h-14 rounded-full flex items-center justify-center
              ${medal.color}
              ${medal.isUnlocked ? '' : 'opacity-50'}
            `}
          >
            {medal.icon && <span className="text-white text-xl">{medal.icon}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
