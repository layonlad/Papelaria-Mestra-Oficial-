import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'auto';
  showSubtitle?: boolean;
  className?: string;
}

export const BrandLogoIcon: React.FC<{ className?: string; strokeWidth?: number }> = ({
  className = 'w-8 h-8 text-amber-500',
  strokeWidth = 2.2,
}) => {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Top Left Open Box Flap */}
      <path d="M 46 22 L 20 28 L 12 36 L 30 46" />
      {/* Top Right Open Box Flap */}
      <path d="M 54 22 L 80 28 L 88 36 L 70 46" />

      {/* Top Center Opening Loop / Fold */}
      <path d="M 50 18 Q 45 32 50 44 Q 55 32 50 18 Z" />

      {/* Box Outer Contours */}
      <path d="M 12 36 L 12 70 Q 12 80 24 86 L 50 96 L 76 86 Q 88 80 88 70 L 88 36" />

      {/* M-shaped interior box geometry */}
      <path d="M 12 48 Q 28 44 28 66 Q 28 80 44 88 L 50 96" />
      <path d="M 88 48 Q 72 44 72 66 Q 72 80 56 88 L 50 96" />
      <path d="M 30 46 L 50 64 L 70 46" />
    </svg>
  );
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  variant = 'auto',
  showSubtitle = true,
  className = '',
}) => {
  const sizeClasses = {
    sm: { icon: 'w-7 h-7', title: 'text-base', sub: 'text-[9px]' },
    md: { icon: 'w-9 h-9', title: 'text-lg', sub: 'text-[10px]' },
    lg: { icon: 'w-12 h-12', title: 'text-2xl', sub: 'text-xs' },
    xl: { icon: 'w-20 h-20', title: 'text-4xl', sub: 'text-sm' },
  }[size];

  const textColor = variant === 'light' ? 'text-stone-900' : variant === 'dark' ? 'text-stone-100' : 'text-stone-100 dark:text-stone-100';
  const subColor = variant === 'light' ? 'text-stone-600' : 'text-stone-400';
  const iconColor = 'text-amber-500 hover:text-amber-400 transition-colors';

  return (
    <div className={`inline-flex items-center space-x-3 select-none ${className}`}>
      {/* Box M Logo Symbol */}
      <div className={`shrink-0 ${iconColor}`}>
        <BrandLogoIcon className={sizeClasses.icon} />
      </div>

      {/* Typography */}
      <div className="flex flex-col text-left">
        <span className={`font-serif font-bold tracking-tight leading-none ${sizeClasses.title} ${textColor}`}>
          Papelaria Mestra
        </span>
        {showSubtitle && (
          <span className={`font-sans font-medium tracking-widest uppercase mt-0.5 ${sizeClasses.sub} ${subColor}`}>
            Sistema para Ateliês
          </span>
        )}
      </div>
    </div>
  );
};
