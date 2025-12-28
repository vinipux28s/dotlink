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
    primary: 'bg-primary hover:bg-primary/90 text-white glow-violet hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]',
    secondary: 'bg-white/5 hover:bg-white/10 text-off-white border border-white/10 backdrop-blur-md',
    ghost: 'bg-transparent hover:bg-white/5 text-off-white',
    pill: 'bg-white/5 hover:bg-white/10 text-off-white border border-white/20 backdrop-blur-md rounded-full px-5 py-2.5'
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
