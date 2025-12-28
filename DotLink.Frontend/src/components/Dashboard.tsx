import React, { useState, useEffect } from 'react';
import { GlassCard } from './GlassCard';
import { api } from '../services/api';
import { 
  Home, 
  TrendingUp, 
  Bell, 
  MessageSquare, 
  User, 
  Settings,
  Search,
  PlusCircle,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  ChevronRight,
  Flame,
  Trophy,
  Zap
} from 'lucide-react';
import { GlassButton } from './GlassButton';

interface Post {
  id: string;
  author: {
    username: string;
    avatar: string;
    verified: boolean;
  };
  content: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  }[];
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  community: string;
}

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  likes: number;
  replies: Comment[];
  timestamp: string;
}

export const Dashboard: React.FC<{ 
  onCreatePost: () => void;
  onViewProfile: () => void;
}> = ({ onCreatePost, onViewProfile }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'trending'>('home');
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [hoveredComment, setHoveredComment] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<{ tag: string; posts: string; trend: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const mapPost = (p: any): Post => ({
    id: p.id,
    author: {
      username: p.owner.username,
      avatar: p.owner.profilePictureKey || '👨‍💻',
      verified: p.owner.isVerified
    },
    content: p.content,
    media: p.mediaItems ? JSON.parse(p.mediaItems) : [],
    likes: 0,
    comments: 0,
    shares: p.sharesCount,
    timestamp: new Date(p.createdAt).toLocaleDateString(),
    community: p.community || 'general',
    replies: [] // Initialize empty replies
  });

  const handleSearch = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      try {
        setLoading(true);
        const results = await api.posts.search(searchQuery);
        setPosts(results.map(mapPost));
      } catch (error) {
        console.error('Search failed', error);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [postsData, trendingData] = await Promise.all([
          activeTab === 'home' ? api.posts.getAll() : api.posts.getTrending(),
          api.posts.getTrendingTags() 
        ]);

        setPosts(postsData.map(mapPost));
        
        setTrendingTopics(trendingData.map((t: any) => ({ 
            tag: t.tag, 
            posts: t.postCount + ' posts', 
            trend: '🔥' 
        })));
        
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);
        // I added /api/trending/tags, let's use it
        // const tagsData = await api.request('/trending/tags');
        // setTrendingTopics(tagsData.map((t: any) => ({ tag: t.tag, posts: t.postCount + ' posts', trend: '+10%' })));
        
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  // Mock data removed in favor of API
  const mockComments: Record<string, Comment[]> = {
    '1': [
      {
        id: 'c1',
        author: 'ai_enthusiast',
        avatar: '🤖',
        content: 'This is incredible! Can you share more details about the architecture?',
        likes: 45,
        timestamp: '1h ago',
        replies: [
          {
            id: 'c1-r1',
            author: 'tech_visionary',
            avatar: '👨‍💻',
            content: 'Sure! We used a hybrid approach combining collaborative filtering with deep learning. Will post a full breakdown soon.',
            likes: 23,
            timestamp: '45m ago',
            replies: []
          }
        ]
      },
      {
        id: 'c2',
        author: 'startup_founder',
        avatar: '💼',
        content: 'Would love to integrate this into our platform. Are you planning to open-source?',
        likes: 32,
        timestamp: '30m ago',
        replies: []
      }
    ]
  };

  // const trendingTopics = [
  //   { tag: 'CyberMinimalism', posts: '12.4K', trend: '+145%' },
  //   { tag: 'AIRevolution', posts: '8.9K', trend: '+89%' },
  //   { tag: 'Web3Social', posts: '6.2K', trend: '+67%' },
  //   { tag: 'DesignSystems', posts: '4.1K', trend: '+34%' }
  // ];

  const leaderboard = [
    { rank: 1, user: 'tech_visionary', karma: 45678, badge: '🏆' },
    { rank: 2, user: 'creative_mind', karma: 38942, badge: '🥈' },
    { rank: 3, user: 'data_scientist', karma: 32156, badge: '🥉' }
  ];

  const liveActivity = [
    { user: 'user123', action: 'posted in tech', time: 'just now' },
    { user: 'designer99', action: 'liked your post', time: '1m ago' },
    { user: 'dev_master', action: 'commented on design', time: '2m ago' }
  ];

  const renderComment = (comment: Comment, depth: number = 0) => (
    <div
      key={comment.id}
      className={`${depth > 0 ? 'ml-8 mt-3' : 'mt-4'} relative`}
      onMouseEnter={() => setHoveredComment(comment.id)}
      onMouseLeave={() => setHoveredComment(null)}
    >
      {/* Hierarchy line */}
      {depth > 0 && (
        <div
          className={`absolute left-0 top-0 bottom-0 w-0.5 transition-all duration-300 ${
            hoveredComment === comment.id ? 'bg-primary glow-violet' : 'bg-white/10'
          }`}
        />
      )}
      
      <div className="flex gap-3">
        <div className="text-2xl">{comment.avatar}</div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-off-white">{comment.author}</span>
            <span className="text-xs text-off-white/40">{comment.timestamp}</span>
          </div>
          <p className="text-off-white/80 mb-2">{comment.content}</p>
          <div className="flex items-center gap-4 text-sm text-off-white/60">
            <button className="hover:text-primary transition-colors flex items-center gap-1">
              <Heart size={14} />
              {comment.likes}
            </button>
            <button className="hover:text-primary transition-colors">Reply</button>
          </div>
        </div>
      </div>
      
      {comment.replies.map(reply => renderComment(reply, depth + 1))}
    </div>
  );

  const renderPost = (post: Post) => (
    <GlassCard key={post.id} className="mb-4" hover>
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{post.author.avatar}</div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-off-white">{post.author.username}</span>
              {post.author.verified && (
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-off-white/60">
              <span>r/{post.community}</span>
              <span>•</span>
              <span>{post.timestamp}</span>
            </div>
          </div>
        </div>
        <button className="text-off-white/60 hover:text-off-white transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Post Content */}
      <p className="text-off-white mb-4">{post.content}</p>

      {/* Post Media */}
      {post.media && post.media.length > 0 && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <img
            src={post.media[0].url}
            alt="Post media"
            className="w-full h-64 object-cover cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
          />
        </div>
      )}

      {/* Post Actions */}
      <div className="flex items-center gap-6 pt-4 border-t border-white/10">
        <button className="flex items-center gap-2 text-off-white/60 hover:text-primary transition-colors group">
          <Heart size={18} className="group-hover:fill-primary" />
          <span>{post.likes.toLocaleString()}</span>
        </button>
        <button className="flex items-center gap-2 text-off-white/60 hover:text-success transition-colors">
          <MessageCircle size={18} />
          <span>{post.comments}</span>
        </button>
        <button className="flex items-center gap-2 text-off-white/60 hover:text-primary transition-colors">
          <Share2 size={18} />
          <span>{post.shares}</span>
        </button>
        <button className="ml-auto text-off-white/60 hover:text-primary transition-colors">
          <Bookmark size={18} />
        </button>
      </div>

      {/* Comments Section */}
      {expandedPost === post.id && mockComments[post.id] && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <h4 className="font-semibold text-off-white mb-4">Comments</h4>
          {mockComments[post.id].map(comment => renderComment(comment))}
        </div>
      )}
    </GlassCard>
  );

  return (
    <div className="min-h-screen bg-midnight-black">
      <div className="max-w-[1800px] mx-auto flex gap-4 p-4">
        {/* Left Sidebar - Navigation (Slim) */}
        <div className="w-20 flex-shrink-0 hidden md:block">
          <div className="sticky top-4 space-y-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`w-full h-16 rounded-xl flex items-center justify-center transition-all duration-300 ${
                activeTab === 'home'
                  ? 'bg-primary text-white glow-violet'
                  : 'bg-white/5 text-off-white/60 hover:bg-white/10'
              }`}
              title="Home"
            >
              <Home size={24} />
            </button>
            <button
              onClick={() => setActiveTab('trending')}
              className={`w-full h-16 rounded-xl flex items-center justify-center transition-all duration-300 ${
                activeTab === 'trending'
                  ? 'bg-primary text-white glow-violet'
                  : 'bg-white/5 text-off-white/60 hover:bg-white/10'
              }`}
              title="Trending"
            >
              <TrendingUp size={24} />
            </button>
            <button
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300"
              title="Notifications"
            >
              <Bell size={24} />
            </button>
            <button
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300"
              title="Messages"
            >
              <MessageSquare size={24} />
            </button>
            <button
              onClick={onViewProfile}
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300"
              title="Profile"
            >
              <User size={24} />
            </button>
            <button
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300"
              title="Settings"
            >
              <Settings size={24} />
            </button>
            <button
              onClick={onCreatePost}
              className="w-full h-16 rounded-xl bg-primary text-white hover:bg-primary/90 flex items-center justify-center transition-all duration-300 glow-violet"
              title="Create Post"
            >
              <PlusCircle size={24} />
            </button>
          </div>
        </div>

        {/* Center - Feed */}
        <div className="flex-1 max-w-3xl pb-24 md:pb-0">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-off-white/40" size={20} />
              <input
                type="text"
                placeholder="Search DotLink..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                className="w-full pl-12 pr-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-off-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
              />
            </div>
          </div>

          {/* Feed */}
          <div>
            {loading ? (
              <div className="text-center text-off-white/60 py-8">Loading posts...</div>
            ) : (
              posts.map(renderPost)
            )}
          </div>

          {/* Load More */}
          <div className="text-center py-8">
            <GlassButton variant="secondary">
              Load More Posts
            </GlassButton>
          </div>
        </div>

        {/* Right Sidebar - Contextual Widgets */}
        <div className="w-80 flex-shrink-0 space-y-4 hidden xl:block">
          <div className="sticky top-4 space-y-4">
            {/* Trending Topics */}
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-off-white flex items-center gap-2">
                  <Flame className="text-primary" size={20} />
                  Trending Topics
                </h3>
              </div>
              <div className="space-y-3">
                {trendingTopics.map((topic, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="font-medium text-off-white">#{topic.tag}</div>
                      <div className="text-sm text-off-white/60">{topic.posts} posts</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-success">{topic.trend}</span>
                      <ChevronRight size={16} className="text-off-white/40 group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Community Leaderboard */}
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-off-white flex items-center gap-2">
                  <Trophy className="text-primary" size={20} />
                  Top Contributors
                </h3>
              </div>
              <div className="space-y-3">
                {leaderboard.map((entry) => (
                  <div
                    key={entry.rank}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <span className="text-2xl">{entry.badge}</span>
                    <div className="flex-1">
                      <div className="font-medium text-off-white">{entry.user}</div>
                      <div className="text-sm text-off-white/60">{entry.karma.toLocaleString()} karma</div>
                    </div>
                    <div className="text-xs text-off-white/40">#{entry.rank}</div>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Live Activity */}
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-off-white flex items-center gap-2">
                  <Zap className="text-success" size={20} />
                  Live Activity
                </h3>
              </div>
              <div className="space-y-3">
                {liveActivity.map((activity, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-success rounded-full mt-2 animate-pulse" />
                    <div className="flex-1">
                      <p className="text-sm text-off-white/80">
                        <span className="text-primary">{activity.user}</span> {activity.action}
                      </p>
                      <p className="text-xs text-off-white/40">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-midnight-black/95 backdrop-blur-md border-t border-white/10 z-40">
        <div className="flex items-center justify-around p-3">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'home' ? 'text-primary' : 'text-off-white/60'
            }`}
          >
            <Home size={24} />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => setActiveTab('trending')}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'trending' ? 'text-primary' : 'text-off-white/60'
            }`}
          >
            <TrendingUp size={24} />
            <span className="text-xs">Trending</span>
          </button>
          <button
            onClick={onCreatePost}
            className="w-14 h-14 -mt-8 bg-primary rounded-full flex items-center justify-center glow-violet"
          >
            <PlusCircle size={28} className="text-white" />
          </button>
          <button className="flex flex-col items-center gap-1 text-off-white/60">
            <Bell size={24} />
            <span className="text-xs">Alerts</span>
          </button>
          <button
            onClick={onViewProfile}
            className="flex flex-col items-center gap-1 text-off-white/60"
          >
            <User size={24} />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};