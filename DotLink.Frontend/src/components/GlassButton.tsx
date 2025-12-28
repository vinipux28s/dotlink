import React from 'react';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'pill';
  children: React.ReactNode;
}

export const GlassButton: React.FC<GlassButtonProps> = ({ 
  variant = 'primary', 
  children, 
  className = '', 
  ...props 
}) => {
  const baseClasses = 'px-6 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'bg-primary hover:bg-primary/90 text-primary-foreground glow-violet hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]',
    secondary: 'bg-secondary hover:bg-secondary/80 text-foreground border border-border backdrop-blur-md',
    ghost: 'bg-transparent hover:bg-accent text-foreground',
    pill: 'bg-secondary hover:bg-secondary/80 text-foreground border border-border backdrop-blur-md rounded-full px-5 py-2.5'
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
