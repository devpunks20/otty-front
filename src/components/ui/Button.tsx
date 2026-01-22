import { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = `
    font-bold rounded-xl md:rounded-2xl transition-all duration-200 uppercase tracking-wide
    active:scale-[0.97] touch-manipulation
  `;
  
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark shadow-[0_4px_0_#4CAD02] active:shadow-[0_2px_0_#4CAD02] active:translate-y-[2px]',
    secondary: 'bg-gray-200 text-gray-400 hover:bg-gray-300 active:bg-gray-300',
    outline: 'bg-white border-2 border-gray-200 text-gray-500 hover:border-primary hover:text-primary active:bg-gray-50',
    danger: 'bg-danger text-white hover:bg-red-600 shadow-[0_4px_0_#c53030] active:shadow-[0_2px_0_#c53030] active:translate-y-[2px]',
  };

  const sizes = {
    sm: 'py-2 px-3 md:px-4 text-xs md:text-sm',
    md: 'py-2.5 md:py-3 px-4 md:px-6 text-sm md:text-base',
    lg: 'py-3 md:py-4 px-6 md:px-8 text-base md:text-lg',
  };

  const disabledStyles = disabled
    ? 'opacity-50 cursor-not-allowed bg-gray-200 text-gray-400 shadow-none hover:bg-gray-200 active:scale-100 active:translate-y-0'
    : '';

  return (
    <button
      className={`
        ${baseStyles}
        ${disabled ? disabledStyles : variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
