import React from 'react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';
import { Inbox, Users, TrendingUp } from 'lucide-react';

interface EmptyStateProps {
  type: 'posts' | 'followers' | 'profile';
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type, onAction }) => {
  const configs = {
    posts: {
      icon: Inbox,
      title: 'No Posts Yet',
      description: 'Start sharing your thoughts with the DotLink community',
      actionText: 'Create Your First Post',
      illustration: (
        <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-primary/20 to-success/20 rounded-2xl flex items-center justify-center">
          <Inbox size={48} className="text-primary" />
        </div>
      )
    },
    followers: {
      icon: Users,
      title: 'No Followers Yet',
      description: 'Share great content to build your community',
      actionText: 'Explore Communities',
      illustration: (
        <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-primary/20 to-success/20 rounded-2xl flex items-center justify-center">
          <Users size={48} className="text-primary" />
        </div>
      )
    },
    profile: {
      icon: TrendingUp,
      title: 'Complete Your Profile',
      description: 'Add your bio, skills, and interests to get discovered',
      actionText: 'Edit Profile',
      illustration: (
        <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-primary/20 to-success/20 rounded-2xl flex items-center justify-center">
          <TrendingUp size={48} className="text-primary" />
        </div>
      )
    }
  };

  const config = configs[type];

  return (
    <GlassCard className="text-center py-12">
      {config.illustration}
      <h3 className="text-2xl font-bold text-off-white mb-2">{config.title}</h3>
      <p className="text-off-white/60 mb-6 max-w-md mx-auto">{config.description}</p>
      {onAction && (
        <GlassButton variant="primary" onClick={onAction}>
          {config.actionText}
        </GlassButton>
      )}
    </GlassCard>
  );
};
