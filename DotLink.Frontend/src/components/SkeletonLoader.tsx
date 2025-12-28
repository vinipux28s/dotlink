import React from 'react';
import { GlassCard } from './GlassCard';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="min-h-screen bg-midnight-black">
      <div className="max-w-[1800px] mx-auto flex gap-4 p-4">
        {/* Left Sidebar Skeleton */}
        <div className="w-20 flex-shrink-0 space-y-2">
          {[...Array(7)].map((_, i) => (
            <div
              key={i}
              className="w-full h-16 bg-white/5 rounded-xl animate-shimmer"
            />
          ))}
        </div>

        {/* Center Feed Skeleton */}
        <div className="flex-1 max-w-3xl space-y-4">
          {/* Search Bar Skeleton */}
          <div className="h-12 bg-white/5 rounded-xl animate-shimmer" />

          {/* Post Skeletons */}
          {[...Array(3)].map((_, i) => (
            <GlassCard key={i}>
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/10 rounded-full animate-shimmer" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-white/10 rounded w-32 animate-shimmer" />
                  <div className="h-3 bg-white/10 rounded w-24 animate-shimmer" />
                </div>
              </div>

              {/* Content */}
              <div className="space-y-2 mb-4">
                <div className="h-4 bg-white/10 rounded w-full animate-shimmer" />
                <div className="h-4 bg-white/10 rounded w-5/6 animate-shimmer" />
                <div className="h-4 bg-white/10 rounded w-4/6 animate-shimmer" />
              </div>

              {/* Image */}
              <div className="h-64 bg-white/10 rounded-lg mb-4 animate-shimmer" />

              {/* Actions */}
              <div className="flex gap-6 pt-4 border-t border-white/10">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-6 w-16 bg-white/10 rounded animate-shimmer" />
                ))}
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Right Sidebar Skeleton */}
        <div className="w-80 flex-shrink-0 space-y-4">
          {[...Array(3)].map((_, i) => (
            <GlassCard key={i}>
              <div className="h-6 bg-white/10 rounded w-32 mb-4 animate-shimmer" />
              <div className="space-y-3">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-16 bg-white/10 rounded-lg animate-shimmer" />
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
};