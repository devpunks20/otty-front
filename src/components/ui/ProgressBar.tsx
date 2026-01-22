interface ProgressBarProps {
  current: number;
  total: number;
  showText?: boolean;
  color?: 'primary' | 'warning' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProgressBar({
  current,
  total,
  showText = true,
  color = 'primary',
  size = 'md',
  className = '',
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.min((current / total) * 100, 100) : 0;

  const colors = {
    primary: 'bg-primary',
    warning: 'bg-warning',
    secondary: 'bg-secondary',
  };

  const sizes = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className={`relative ${className}`}>
      <div className={`w-full bg-gray-200 rounded-full ${sizes[size]} overflow-hidden`}>
        <div
          className={`${colors[color]} ${sizes[size]} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showText && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-semibold text-gray-500">
            {current}/{total}
          </span>
        </div>
      )}
    </div>
  );
}
