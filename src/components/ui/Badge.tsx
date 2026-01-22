import { ReactNode } from 'react';

interface BadgeProps {
  icon?: ReactNode;
  value: number | string;
  color?: 'warning' | 'yellow' | 'secondary' | 'primary';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  icon,
  value,
  color = 'warning',
  size = 'md',
  className = '',
}: BadgeProps) {
  const colors = {
    warning: 'text-warning',
    yellow: 'text-yellow',
    secondary: 'text-secondary',
    primary: 'text-primary',
  };

  const sizes = {
    sm: 'text-sm gap-1',
    md: 'text-base gap-1.5',
  };

  return (
    <div
      className={`
        flex items-center font-bold
        ${colors[color]}
        ${sizes[size]}
        ${className}
      `}
    >
      {icon && <span className="text-lg">{icon}</span>}
      <span>{value}</span>
    </div>
  );
}
