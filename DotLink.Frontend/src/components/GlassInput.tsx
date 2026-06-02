import React, { forwardRef, useState } from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ label, error, success, className = '', ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);

    const getGlowClass = () => {
      if (error) return 'glow-red';
      if (success) return 'glow-cyan';
      if (isFocused) return 'glow-violet';
      return '';
    };

    return (
      <div className="w-full">
        {label && (
          <label className="block mb-2 text-foreground/80">{label}</label>
        )}
        <div className={`relative ${getGlowClass()} transition-all duration-300 rounded-xl`}>
          <input
            ref={ref}
            className={`
              w-full px-4 py-3 
              bg-card 
              backdrop-blur-md
              border border-border
              rounded-xl
              text-foreground placeholder:text-muted-foreground
              transition-all duration-300
              focus:outline-none focus:border-primary/50
              ${error ? 'border-destructive/50' : ''}
              ${success ? 'border-success/50' : ''}
              ${className}
            `}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-sm text-destructive">{error}</p>
        )}
        {success && (
          <p className="mt-1.5 text-sm text-success">{success}</p>
        )}
      </div>
    );
  }
);

GlassInput.displayName = 'GlassInput';
