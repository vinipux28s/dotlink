import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';
import { api } from '../services/api';
import {
  Edit3,
  MapPin,
  Calendar,
  Link as LinkIcon,
  Mail,
  MessageCircle,
  UserPlus,
  UserMinus,
  Shield,
  TrendingUp,
  Award,
  Eye,
  Lock,
  Settings,
  BarChart3,
  Activity,
  Camera,
  Loader2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface UserProfileProps {
  isOwnProfile?: boolean;
  onBack: () => void;
  onViewMessages?: () => void;
  userId?: string;
}

export const UserProfile: React.FC<UserProfileProps> = ({ 
  isOwnProfile = true,
  onBack,
  onViewMessages,
  userId
}) => {
  const [viewMode, setViewMode] = useState<'public' | 'private'>(isOwnProfile ? 'private' : 'public');
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any[]>([]);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [showFollowModal, setShowFollowModal] = useState<'followers' | 'following' | null>(null);
  const [followList, setFollowList] = useState<any[]>([]);
  const [loadingFollowList, setLoadingFollowList] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch followers or following list
  const fetchFollowList = async (type: 'followers' | 'following') => {
    if (!user?.id) return;
    
    try {
      setLoadingFollowList(true);
      const data = type === 'followers' 
        ? await api.users.getFollowers(user.id)
        : await api.users.getFollowings(user.id);
      setFollowList(data || []);
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
      setFollowList([]);
    } finally {
      setLoadingFollowList(false);
    }
  };

  const handleShowFollowModal = (type: 'followers' | 'following') => {
    setShowFollowModal(type);
    fetchFollowList(type);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        let userData;
        
        if (userId && !isOwnProfile) {
          userData = await api.users.getProfile(userId);
          // Check if we're following this user
          try {
            const currentUser = await api.auth.me();
            const followings = await api.users.getFollowings(currentUser.id);
            setIsFollowing(followings.some((f: any) => f.id === userId));
          } catch { }
        } else {
          userData = await api.auth.me();
        }
        
        setUser(userData);
        
        if (userData && userData.id) {
          const statsData = await api.users.getStats(userData.id);
          setStats(statsData);
          
          // Fetch user's posts
          try {
            const postsData = await api.users.getPosts(userData.id);
            const posts = (postsData.items || postsData || []).slice(0, 5).map((p: any) => ({
              id: p.id,
              title: p.title || p.content?.substring(0, 50) + '...',
              votes: p.upvotes - p.downvotes,
              comments: p.commentCount || 0,
              community: p.community?.name || 'general'
            }));
            setUserPosts(posts);
          } catch (err) {
            console.error('Failed to fetch user posts:', err);
          }
        }
        
        if (userData) {
          setBio(userData.bio || '');
          setLocation(userData.location || '');
          setWebsite(userData.website || '');
        }
      } catch (error) {
        console.error('Failed to fetch profile', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, isOwnProfile]);

  const handleFollow = async () => {
    if (!user || followLoading) return;
    
    try {
      setFollowLoading(true);
      if (isFollowing) {
        await api.users.unfollow(user.id);
        setIsFollowing(false);
        setUser((prev: any) => ({ ...prev, followersCount: Math.max(0, prev.followersCount - 1) }));
      } else {
        await api.users.follow(user.id);
        setIsFollowing(true);
        setUser((prev: any) => ({ ...prev, followersCount: prev.followersCount + 1 }));
      }
    } catch (error) {
      console.error('Follow action failed:', error);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setUploadingPhoto(true);
      await api.users.uploadProfilePicture(file);
      // Refresh user data
      const userData = await api.auth.me();
      setUser(userData);
    } catch (error) {
      console.error('Failed to upload profile picture:', error);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true);
      await api.users.updateProfile({ bio, location, website });
      setIsEditing(false);
      // Refresh user data
      const userData = await api.auth.me();
      setUser(userData);
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setSavingProfile(false);
    }
  };

  // Fallback data if loading or error
  const displayUser = user ? {
    username: user.username,
    avatar: user.profilePictureKey || '👨‍💻',
    verified: user.isVerified,
    coverImage: user.coverImageKey || 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200',
    joinDate: new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    stats: {
      posts: stats.reduce((acc, curr) => acc + curr.posts, 0),
      karma: user.karma,
      followers: user.followersCount,
      following: user.followingCount
    }
  } : {
    username: 'tech_visionary',
    avatar: '👨‍💻',
    verified: true,
    coverImage: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=1200',
    joinDate: 'January 2024',
    stats: {
      posts: 0,
      karma: 0,
      followers: 0,
      following: 0
    }
  };

  const skillsTags = user?.skills ? (typeof user.skills === 'string' ? JSON.parse(user.skills) : user.skills) : [];

  // Use dynamic posts from API, or empty array if none
  const topPosts = userPosts.length > 0 ? userPosts : [];

  const activityData = stats.length > 0 ? stats.map(s => ({
    month: s.month,
    posts: s.posts,
    karma: s.karma
  })) : [];

  const privacySettings = [
    { label: 'Profile Visibility', value: 'Public', icon: Eye },
    { label: 'Email Privacy', value: 'Private', icon: Mail },
    { label: 'Activity Status', value: 'Visible', icon: Activity },
    { label: 'Two-Factor Auth', value: 'Enabled', icon: Shield }
  ];

  return (
    <div className="min-h-screen bg-midnight-black pb-12">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 pt-4">
        <button
          onClick={onBack}
          className="px-4 py-2 text-off-white/60 hover:text-off-white transition-colors"
        >
          ← Back to Feed
        </button>
      </div>

      {/* Cover Image */}
      <div className="relative h-72 overflow-hidden">
        <img
          src={displayUser.coverImage}
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-black via-midnight-black/50 to-transparent" />
        
        {isOwnProfile && (
          <button className="absolute top-4 right-4 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-off-white hover:bg-white/20 transition-all flex items-center gap-2">
            <Edit3 size={16} />
            Edit Cover
          </button>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Profile Header */}
        <div className="relative -mt-24 mb-6">
          <GlassCard className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 text-7xl bg-gradient-to-br from-primary/20 to-success/20 rounded-2xl flex items-center justify-center border-4 border-midnight-black overflow-hidden">
                  {user?.profilePictureKey ? (
                    <img 
                      src={`http://localhost:5024/api/file/${user.profilePictureKey}`} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    displayUser.avatar
                  )}
                </div>
                {isOwnProfile && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                      className="hidden"
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingPhoto}
                      className="absolute bottom-0 right-0 w-10 h-10 bg-primary rounded-lg flex items-center justify-center hover:bg-primary/90 transition-all disabled:opacity-50"
                    >
                      {uploadingPhoto ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Camera size={16} />
                      )}
                    </button>
                  </>
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-3xl font-extrabold text-off-white">
                        {displayUser.username}
                      </h1>
                      {displayUser.verified && (
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    
                    {isEditing && isOwnProfile ? (
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-off-white resize-none focus:outline-none focus:border-primary/50"
                        rows={2}
                      />
                    ) : (
                      <p className="text-off-white/70 max-w-2xl">{bio}</p>
                    )}
                  </div>

                  {isOwnProfile ? (
                    <div className="flex gap-2">
                      {viewMode === 'private' && (
                        isEditing ? (
                          <GlassButton
                            variant="primary"
                            onClick={handleSaveProfile}
                            disabled={savingProfile}
                          >
                            {savingProfile ? (
                              <Loader2 size={16} className="mr-2 animate-spin" />
                            ) : null}
                            Save Profile
                          </GlassButton>
                        ) : (
                          <GlassButton
                            variant="secondary"
                            onClick={() => setIsEditing(true)}
                          >
                            <Edit3 size={16} className="mr-2" />
                            Edit Profile
                          </GlassButton>
                        )
                      )}
                      <GlassButton
                        variant="ghost"
                        onClick={() => setViewMode(viewMode === 'public' ? 'private' : 'public')}
                      >
                        {viewMode === 'public' ? <Lock size={16} className="mr-2" /> : <Eye size={16} className="mr-2" />}
                        {viewMode === 'public' ? 'Private View' : 'Public View'}
                      </GlassButton>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <GlassButton 
                        variant={isFollowing ? "secondary" : "primary"}
                        onClick={handleFollow}
                        disabled={followLoading}
                      >
                        {followLoading ? (
                          <Loader2 size={16} className="mr-2 animate-spin" />
                        ) : isFollowing ? (
                          <UserMinus size={16} className="mr-2" />
                        ) : (
                          <UserPlus size={16} className="mr-2" />
                        )}
                        {isFollowing ? 'Unfollow' : 'Follow'}
                      </GlassButton>
                      <GlassButton variant="secondary" onClick={onViewMessages}>
                        <MessageCircle size={16} className="mr-2" />
                        Message
                      </GlassButton>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-off-white/60 mb-4">
                  {isEditing && isOwnProfile ? (
                    <>
                      <div className="flex items-center gap-1">
                        <MapPin size={16} />
                        <input
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="px-2 py-1 bg-white/5 border border-white/10 rounded text-off-white text-sm"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <LinkIcon size={16} />
                        <input
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          className="px-2 py-1 bg-white/5 border border-white/10 rounded text-off-white text-sm"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        <MapPin size={16} />
                        {location}
                      </div>
                      <div className="flex items-center gap-1">
                        <LinkIcon size={16} />
                        <a href={website} className="text-primary hover:text-primary/80">{website}</a>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        Joined {displayUser.joinDate}
                      </div>
                    </>
                  )}
                </div>

                {/* Stats Strip (Bento) */}
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: 'Posts', value: displayUser.stats.posts.toLocaleString(), onClick: undefined },
                    { label: 'Karma', value: displayUser.stats.karma.toLocaleString(), onClick: undefined },
                    { label: 'Followers', value: displayUser.stats.followers.toLocaleString(), onClick: () => handleShowFollowModal('followers') },
                    { label: 'Following', value: displayUser.stats.following.toLocaleString(), onClick: () => handleShowFollowModal('following') }
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className={`p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-all ${stat.onClick ? 'cursor-pointer' : ''}`}
                      onClick={stat.onClick}
                    >
                      <div className="text-2xl font-extrabold text-off-white">{stat.value}</div>
                      <div className="text-sm text-off-white/60">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Content Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {viewMode === 'public' ? (
              <>
                {/* Skills/Interests Tag Cloud */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4 flex items-center gap-2">
                    <Award className="text-primary" size={20} />
                    Skills & Interests
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {skillsTags.map((skill) => (
                      <div
                        key={skill}
                        className="px-4 py-2 bg-gradient-to-r from-primary/20 to-success/20 border border-primary/30 rounded-full text-off-white hover:scale-105 transition-transform cursor-pointer"
                      >
                        {skill}
                      </div>
                    ))}
                    {isOwnProfile && isEditing && (
                      <button className="px-4 py-2 bg-white/5 border border-white/10 border-dashed rounded-full text-off-white/60 hover:text-off-white hover:border-primary/30 transition-all">
                        + Add Skill
                      </button>
                    )}
                  </div>
                </GlassCard>

                {/* Top Posts */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4 flex items-center gap-2">
                    <TrendingUp className="text-primary" size={20} />
                    Top Voted Posts
                  </h3>
                  <div className="space-y-3">
                    {topPosts.map((post) => (
                      <div
                        key={post.id}
                        className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all cursor-pointer border border-white/10"
                      >
                        <h4 className="font-medium text-off-white mb-2">{post.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-off-white/60">
                          <span>↑ {post.votes.toLocaleString()}</span>
                          <span>💬 {post.comments}</span>
                          <span>r/{post.community}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </>
            ) : (
              <>
                {/* Analytics */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4 flex items-center gap-2">
                    <BarChart3 className="text-primary" size={20} />
                    Activity Analytics
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activityData}>
                        <defs>
                          <linearGradient id="colorKarma" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis 
                          dataKey="month" 
                          stroke="rgba(226, 232, 240, 0.6)"
                          style={{ fontSize: '12px' }}
                        />
                        <YAxis 
                          stroke="rgba(226, 232, 240, 0.6)"
                          style={{ fontSize: '12px' }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(18, 18, 18, 0.95)',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                            borderRadius: '8px',
                            color: '#E2E8F0'
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="karma" 
                          stroke="#8B5CF6" 
                          fillOpacity={1} 
                          fill="url(#colorKarma)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="p-3 bg-primary/10 rounded-lg border border-primary/30">
                      <div className="text-sm text-off-white/60">Total Posts</div>
                      <div className="text-2xl font-bold text-primary">{displayUser.stats.posts}</div>
                      <div className="text-xs text-off-white/40 mt-1">All time</div>
                    </div>
                    <div className="p-3 bg-success/10 rounded-lg border border-success/30">
                      <div className="text-sm text-off-white/60">Total Karma</div>
                      <div className="text-2xl font-bold text-success">{displayUser.stats.karma.toLocaleString()}</div>
                      <div className="text-xs text-off-white/40 mt-1">Reputation score</div>
                    </div>
                  </div>
                </GlassCard>

                {/* Privacy & Security Dashboard */}
                <GlassCard>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-off-white flex items-center gap-2">
                      <Shield className="text-primary" size={20} />
                      Privacy & Security
                    </h3>
                    <button className="text-sm text-primary hover:text-primary/80">
                      Manage All
                    </button>
                  </div>
                  <div className="space-y-3">
                    {privacySettings.map((setting) => (
                      <div
                        key={setting.label}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <setting.icon size={18} className="text-off-white/60" />
                          <span className="text-off-white">{setting.label}</span>
                        </div>
                        <span className={`text-sm px-3 py-1 rounded-full ${
                          setting.value === 'Enabled' || setting.value === 'Private'
                            ? 'bg-success/20 text-success'
                            : 'bg-primary/20 text-primary'
                        }`}>
                          {setting.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {viewMode === 'public' ? (
              <>
                {/* Achievement Badges */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4">Achievements</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {['🏆', '⭐', '🔥', '💎', '🚀', '⚡'].map((badge, i) => (
                      <div
                        key={i}
                        className="aspect-square bg-gradient-to-br from-primary/20 to-success/20 rounded-lg flex items-center justify-center text-3xl hover:scale-110 transition-transform cursor-pointer border border-white/10"
                      >
                        {badge}
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Recent Activity */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {[
                      { action: 'Posted in r/tech', time: '2h ago' },
                      { action: 'Commented on "AI Future"', time: '4h ago' },
                      { action: 'Upvoted 12 posts', time: '6h ago' }
                    ].map((activity, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
                        <div className="flex-1">
                          <p className="text-off-white/80">{activity.action}</p>
                          <p className="text-off-white/40 text-xs">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </>
            ) : (
              <>
                {/* Quick Actions */}
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4">Quick Actions</h3>
                  <div className="space-y-2">
                    <GlassButton variant="secondary" className="w-full justify-start">
                      <Settings size={16} className="mr-2" />
                      Account Settings
                    </GlassButton>
                    <GlassButton variant="secondary" className="w-full justify-start">
                      <Shield size={16} className="mr-2" />
                      Privacy Settings
                    </GlassButton>
                    <GlassButton variant="secondary" className="w-full justify-start">
                      <BarChart3 size={16} className="mr-2" />
                      View Full Analytics
                    </GlassButton>
                  </div>
                </GlassCard>

                {/* Account Status */}
                <GlassCard className="bg-primary/5 border-primary/30">
                  <h3 className="font-semibold text-off-white mb-3">Account Status</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-off-white/60">Plan</span>
                      <span className="text-primary font-medium">Premium</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-off-white/60">Storage Used</span>
                      <span className="text-off-white">2.4 GB / 10 GB</span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mt-2">
                      <div className="h-full w-[24%] bg-primary rounded-full" />
                    </div>
                  </div>
                </GlassCard>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Followers/Following Modal */}
      {showFollowModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <GlassCard className="w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
              <h2 className="text-xl font-bold text-off-white capitalize">{showFollowModal}</h2>
              <button 
                onClick={() => setShowFollowModal(null)}
                className="p-2 text-off-white/60 hover:text-off-white hover:bg-white/5 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-2">
              {loadingFollowList ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : followList.length === 0 ? (
                <div className="text-center py-8 text-off-white/60">
                  No {showFollowModal} yet
                </div>
              ) : (
                followList.map((item) => (
                  <div 
                    key={item.id || item.followerId || item.followeeId} 
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    onClick={() => {
                      setShowFollowModal(null);
                      // Navigate to user profile if we have a navigate function or use window
                      const targetUserId = showFollowModal === 'followers' ? item.followerId : item.followeeId;
                      const targetUsername = item.follower?.username || item.followee?.username || item.username;
                      if (targetUsername) {
                        window.location.href = `/profile/${targetUsername}`;
                      }
                    }}
                  >
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-lg">
                      {(item.follower?.profilePictureKey || item.followee?.profilePictureKey || '👤').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-off-white">
                        {item.follower?.username || item.followee?.username || 'Unknown'}
                      </div>
                      <div className="text-sm text-off-white/60">
                        {item.follower?.bio || item.followee?.bio || 'No bio'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
