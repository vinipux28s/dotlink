import React from 'react';

export const LoadingState: React.FC = () => {
  return (
    <div className="min-h-screen bg-midnight-black flex items-center justify-center">
      <div className="text-center">
        {/* Animated Logo */}
        <div className="mb-8">
          <h1 className="text-6xl font-extrabold bg-gradient-to-r from-primary via-success to-primary bg-clip-text text-transparent animate-pulse">
            DOTLINK
          </h1>
        </div>

        {/* Loading Animation */}
        <div className="flex gap-2 justify-center mb-4">
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-3 h-3 bg-success rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>

        <p className="text-off-white/60">Loading your feed...</p>
      </div>
    </div>
  );
};
