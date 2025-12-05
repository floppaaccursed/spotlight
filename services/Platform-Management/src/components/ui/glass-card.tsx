import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'hover';
}

export const GlassCard = ({ children, className, variant = 'default' }: GlassCardProps) => {
  return (
    <div
      className={cn(
        'bg-card/60 backdrop-blur-glass border border-border/50 rounded-lg shadow-glass',
        variant === 'hover' && 'transition-all duration-300 hover:shadow-glow hover:scale-[1.02]',
        className
      )}
    >
      {children}
    </div>
  );
};
