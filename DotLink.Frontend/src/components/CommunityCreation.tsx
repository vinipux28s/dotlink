import React, { useState } from 'react';
import { GlassCard } from './GlassCard';
import { GlassInput } from './GlassInput';
import { GlassButton } from './GlassButton';
import { api } from '../services/api';
import { X, Users, Lock, AlertTriangle, Loader2, CheckCircle } from 'lucide-react';

interface CommunityCreationProps {
  onClose: () => void;
  onSuccess?: (communityName: string) => void;
}

export const CommunityCreation: React.FC<CommunityCreationProps> = ({ onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isNsfw, setIsNsfw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleNameChange = (value: string) => {
    // Only allow lowercase letters, numbers, and underscores
    const sanitized = value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    setName(sanitized);
    // Auto-generate display name if not yet edited
    if (!displayName || displayName === name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())) {
      setDisplayName(sanitized.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !displayName.trim()) {
      setError('Name and display name are required');
      return;
    }

    if (name.length < 3) {
      setError('Community name must be at least 3 characters');
      return;
    }

    if (name.length > 21) {
      setError('Community name cannot exceed 21 characters');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.communities.create({
        name: name.trim(),
        displayName: displayName.trim(),
        description: description.trim() || undefined,
        isPrivate,
        isNsfw
      });
      
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.(name);
        onClose();
      }, 1500);
    } catch (err: any) {
      if (err.message?.includes('409') || err.message?.toLowerCase().includes('exists')) {
        setError('A community with this name already exists');
      } else {
        setError(err.message || 'Failed to create community');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <GlassCard className="w-full max-w-lg relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-off-white">Create a Community</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-off-white/60 hover:text-off-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-off-white mb-2">Community Created!</h3>
            <p className="text-off-white/60">r/{name} is now live</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-off-white/80 mb-1.5">
                Community Name
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-off-white/40">r/</span>
                <GlassInput
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="community_name"
                  className="pl-8"
                  maxLength={21}
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-off-white/40 mt-1">
                3-21 characters. Lowercase letters, numbers, and underscores only.
              </p>
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-medium text-off-white/80 mb-1.5">
                Display Name
              </label>
              <GlassInput
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Community Display Name"
                maxLength={100}
                disabled={loading}
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-off-white/80 mb-1.5">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this community about?"
                maxLength={500}
                rows={3}
                disabled={loading}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-off-white placeholder-off-white/40 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 resize-none transition-all"
              />
              <p className="text-xs text-off-white/40 mt-1">
                {description.length}/500 characters
              </p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                  isPrivate 
                    ? 'bg-primary border-primary' 
                    : 'border-white/20 group-hover:border-white/40'
                }`}>
                  {isPrivate && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="sr-only"
                  disabled={loading}
                />
                <div className="flex items-center gap-2">
                  <Lock size={16} className="text-off-white/60" />
                  <span className="text-off-white">Private Community</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                  isNsfw 
                    ? 'bg-red-500 border-red-500' 
                    : 'border-white/20 group-hover:border-white/40'
                }`}>
                  {isNsfw && (
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={isNsfw}
                  onChange={(e) => setIsNsfw(e.target.checked)}
                  className="sr-only"
                  disabled={loading}
                />
                <div className="flex items-center gap-2">
                  <AlertTriangle size={16} className="text-off-white/60" />
                  <span className="text-off-white">18+ / NSFW</span>
                </div>
              </label>
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <GlassButton 
                variant="secondary" 
                onClick={onClose}
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </GlassButton>
              <GlassButton 
                type="submit" 
                className="flex-1"
                disabled={loading || !name.trim() || !displayName.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  'Create Community'
                )}
              </GlassButton>
            </div>
          </form>
        )}
      </GlassCard>
    </div>
  );
};
