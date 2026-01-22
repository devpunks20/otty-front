interface PracticeModeCardProps {
  title: string;
  icon: string;
  gradient: 'purple' | 'pink';
  onClick?: () => void;
}

export function PracticeModeCard({ title, icon, gradient, onClick }: PracticeModeCardProps) {
  const gradients = {
    purple: 'from-purple to-purple/80',
    pink: 'from-pink to-pink/80',
  };

  return (
    <button
      onClick={onClick}
      className={`
        w-full p-6 rounded-2xl bg-gradient-to-br ${gradients[gradient]}
        text-white text-left transition-transform hover:scale-[1.02] active:scale-[0.98]
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{icon}</span>
          <span className="font-bold uppercase tracking-wide">{title}</span>
        </div>
        <span className="text-xl">›</span>
      </div>
    </button>
  );
}
