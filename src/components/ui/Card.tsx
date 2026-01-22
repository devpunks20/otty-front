import { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  shadow?: boolean;
}

export function Card({
  children,
  padding = 'md',
  rounded = '2xl',
  shadow = true,
  className = '',
  ...props
}: CardProps) {
  const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  const roundings = {
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    '3xl': 'rounded-3xl',
  };

  return (
    <div
      className={`
        bg-white
        ${roundings[rounded]}
        ${paddings[padding]}
        ${shadow ? 'shadow-card' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
