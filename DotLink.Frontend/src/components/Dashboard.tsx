import React, { useState, useEffect, useCallback } from 'react';
import { GlassCard } from './GlassCard';
import { CommunityCreation } from './CommunityCreation';
import { api } from '../services/api';
import { signalRService, LiveActivity } from '../services/signalR';
import { 
  Home, 
  TrendingUp, 
  Bell, 
  MessageSquare, 
  User, 
  Users,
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
  Zap,
  ThumbsUp,
  ThumbsDown,
  Send,
  Loader2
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
  contentHtml?: string;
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
  onViewSettings?: () => void;
  onViewMessages?: () => void;
  onViewNotifications?: () => void;
}> = ({ onCreatePost, onViewProfile, onViewSettings, onViewMessages, onViewNotifications }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'trending'>('home');
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [hoveredComment, setHoveredComment] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<{ tag: string; posts: string; trend: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [liveActivities, setLiveActivities] = useState<{ user: string; action: string; time: string }[]>([]);
  const [votedPosts, setVotedPosts] = useState<Record<string, 'up' | 'down' | null>>({});
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState(false);
  const [postComments, setPostComments] = useState<Record<string, Comment[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [leaderboard, setLeaderboard] = useState<{ rank: number; user: string; karma: number; badge: string }[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);

  // Format time ago helper
  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  // Fetch comments for a post
  const fetchComments = async (postId: string) => {
    if (loadingComments[postId]) return;
    
    try {
      setLoadingComments(prev => ({ ...prev, [postId]: true }));
      const data = await api.posts.getComments(postId);
      const comments = (data.items || data || []).map((c: any) => ({
        id: c.id,
        author: c.owner?.username || 'Unknown',
        avatar: c.owner?.profilePictureKey || '👤',
        content: c.content,
        likes: 0,
        timestamp: formatTimeAgo(new Date(c.createdAt)),
        replies: []
      }));
      setPostComments(prev => ({ ...prev, [postId]: comments }));
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  // Fetch unread counts
  useEffect(() => {
    const fetchUnreadCounts = async () => {
      try {
        const msgCount = await api.chat.getUnreadCount();
        setUnreadMessages(msgCount?.count || 0);
      } catch {
        // Ignore errors
      }
      
      // Check notifications from localStorage
      const storedNotifs = localStorage.getItem('notifications');
      if (storedNotifs) {
        try {
          const notifs = JSON.parse(storedNotifs);
          setUnreadNotifications(notifs.filter((n: any) => !n.read).length);
        } catch { }
      }
    };
    fetchUnreadCounts();
  }, []);

  // SignalR connection for live activities
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const connectSignalR = async () => {
      try {
        await signalRService.start(token);
        
        const unsubscribe = signalRService.onLiveActivity((activity: LiveActivity) => {
          setLiveActivities(prev => {
            const newActivity = {
              user: activity.user,
              action: activity.action,
              time: formatTimeAgo(activity.timestamp)
            };
            // Keep max 10 activities, add new one at start
            return [newActivity, ...prev.slice(0, 9)];
          });
        });

        return () => {
          unsubscribe();
          signalRService.stop();
        };
      } catch (err) {
        console.error('Failed to connect to SignalR:', err);
      }
    };

    connectSignalR();

    return () => {
      signalRService.stop();
    };
  }, []);

  const mapPost = (p: any): Post => ({
    id: p.id,
    author: {
      username: p.owner.username,
      avatar: p.owner.profilePictureKey || '👨‍💻',
      verified: p.owner.isVerified
    },
    content: p.content,
    contentHtml: p.contentHtml,
    media: p.mediaItems ? JSON.parse(p.mediaItems) : [],
    likes: p.upVotes || 0,
    comments: p.commentsCount || 0,
    shares: p.sharesCount || 0,
    timestamp: new Date(p.createdAt).toLocaleDateString(),
    community: p.community || 'general',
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
        setCurrentPage(1);
        
        // Try personalized feed first (requires auth), fallback to public feed
        let postsData;
        try {
          postsData = activeTab === 'home' 
            ? await api.posts.getFeed(1, 10) 
            : await api.posts.getTrending();
        } catch {
          // Fallback to public recent posts if not authenticated
          postsData = activeTab === 'home'
            ? await api.posts.getAll(1, 10)
            : await api.posts.getTrending();
        }
        
        const trendingData = await api.posts.getTrendingTags();
        
        const mappedPosts = Array.isArray(postsData) ? postsData.map(mapPost) : (postsData.items || []).map(mapPost);
        setPosts(mappedPosts);
        setHasMorePosts(mappedPosts.length >= 10);
        
        setTrendingTopics(trendingData.map((t: any) => ({ 
            tag: t.tag, 
            posts: t.postCount + ' posts', 
            trend: '🔥' 
        })));

        // Fetch leaderboard (top users by karma) - search for popular users
        try {
          const topUsers = await api.users.search('');
          if (Array.isArray(topUsers) && topUsers.length > 0) {
            setLeaderboard(topUsers.slice(0, 3).map((u: any, i: number) => ({
              rank: i + 1,
              user: u.username,
              karma: u.karma || 0,
              badge: i === 0 ? '🏆' : i === 1 ? '🥈' : '🥉'
            })));
          }
        } catch {
          // Keep default empty leaderboard
        }
        
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  // Load more posts
  const loadMorePosts = async () => {
    if (loadingMore || !hasMorePosts) return;
    
    try {
      setLoadingMore(true);
      const nextPage = currentPage + 1;
      
      let postsData;
      try {
        postsData = activeTab === 'home' 
          ? await api.posts.getFeed(nextPage, 10) 
          : await api.posts.getAll(nextPage, 10);
      } catch {
        postsData = await api.posts.getAll(nextPage, 10);
      }
      
      const newPosts = Array.isArray(postsData) ? postsData.map(mapPost) : (postsData.items || []).map(mapPost);
      
      if (newPosts.length === 0) {
        setHasMorePosts(false);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
        setCurrentPage(nextPage);
        setHasMorePosts(newPosts.length >= 10);
      }
    } catch (error) {
      console.error('Failed to load more posts', error);
    } finally {
      setLoadingMore(false);
    }
  };

  // Handle post voting
  const handleVote = async (postId: string, isUpvote: boolean) => {
    try {
      const currentVote = votedPosts[postId];
      const newVote = currentVote === (isUpvote ? 'up' : 'down') ? null : (isUpvote ? 'up' : 'down');
      
      await api.posts.vote(postId, isUpvote);
      
      setVotedPosts(prev => ({ ...prev, [postId]: newVote }));
      
      // Update post likes count locally
      setPosts(prev => prev.map(post => {
        if (post.id === postId) {
          let likeDelta = 0;
          if (currentVote === 'up' && !isUpvote) likeDelta = -2; // Was upvote, now downvote
          else if (currentVote === 'down' && isUpvote) likeDelta = 2; // Was downvote, now upvote
          else if (currentVote === null && isUpvote) likeDelta = 1; // No vote, upvote
          else if (currentVote === null && !isUpvote) likeDelta = -1; // No vote, downvote
          else if (currentVote === 'up' && newVote === null) likeDelta = -1; // Remove upvote
          else if (currentVote === 'down' && newVote === null) likeDelta = 1; // Remove downvote
          
          return { ...post, likes: post.likes + likeDelta };
        }
        return post;
      }));
    } catch (error) {
      console.error('Vote failed', error);
    }
  };

  // Handle post saving/bookmarking
  const handleSave = (postId: string) => {
    setSavedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  // Handle comment submission
  const handleSubmitComment = async (postId: string) => {
    const text = commentText[postId]?.trim();
    if (!text || submittingComment) return;
    
    try {
      setSubmittingComment(true);
      await api.comments.create(postId, text);
      
      // Clear comment input
      setCommentText(prev => ({ ...prev, [postId]: '' }));
      
      // Update comment count locally
      setPosts(prev => prev.map(post => 
        post.id === postId ? { ...post, comments: post.comments + 1 } : post
      ));
      
      // Refresh comments for this post
      await fetchComments(postId);
    } catch (error) {
      console.error('Comment failed', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Handle expanding post to show comments
  const handleExpandPost = async (postId: string) => {
    const newExpanded = expandedPost === postId ? null : postId;
    setExpandedPost(newExpanded);
    
    // Fetch comments when expanding
    if (newExpanded && !postComments[postId]) {
      await fetchComments(postId);
    }
  };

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
          <div 
            className="text-3xl cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => console.log(`Navigate to profile: ${post.author.username}`)}
          >
            {post.author.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span 
                className="font-semibold text-off-white cursor-pointer hover:text-primary transition-colors"
                onClick={() => console.log(`Navigate to profile: ${post.author.username}`)}
              >
                {post.author.username}
              </span>
              {post.author.verified && (
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-off-white/60">
              <span className="cursor-pointer hover:text-primary transition-colors" onClick={() => console.log(`Navigate to community: ${post.community}`)}>r/{post.community}</span>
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
      {post.contentHtml ? (
        <div 
          className="text-off-white mb-4 prose prose-invert prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      ) : (
        <p className="text-off-white mb-4">{post.content}</p>
      )}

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
        <button 
          onClick={() => handleVote(post.id, true)}
          className={`flex items-center gap-2 transition-colors group ${
            votedPosts[post.id] === 'up' ? 'text-primary' : 'text-off-white/60 hover:text-primary'
          }`}
        >
          <ThumbsUp size={18} className={votedPosts[post.id] === 'up' ? 'fill-primary' : 'group-hover:fill-primary/50'} />
          <span>{post.likes.toLocaleString()}</span>
        </button>
        <button 
          onClick={() => handleVote(post.id, false)}
          className={`flex items-center gap-2 transition-colors group ${
            votedPosts[post.id] === 'down' ? 'text-error' : 'text-off-white/60 hover:text-error'
          }`}
        >
          <ThumbsDown size={18} className={votedPosts[post.id] === 'down' ? 'fill-error' : 'group-hover:fill-error/50'} />
        </button>
        <button 
          onClick={() => handleExpandPost(post.id)}
          className="flex items-center gap-2 text-off-white/60 hover:text-success transition-colors"
        >
          <MessageCircle size={18} />
          <span>{post.comments}</span>
        </button>
        <button className="flex items-center gap-2 text-off-white/60 hover:text-primary transition-colors">
          <Share2 size={18} />
          <span>{post.shares}</span>
        </button>
        <button 
          onClick={() => handleSave(post.id)}
          className={`ml-auto transition-colors ${
            savedPosts.has(post.id) ? 'text-primary' : 'text-off-white/60 hover:text-primary'
          }`}
        >
          <Bookmark size={18} className={savedPosts.has(post.id) ? 'fill-primary' : ''} />
        </button>
      </div>

      {/* Comments Section */}
      {expandedPost === post.id && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <h4 className="font-semibold text-off-white mb-4">Comments ({post.comments})</h4>
          
          {/* Add Comment Input */}
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={commentText[post.id] || ''}
              onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmitComment(post.id)}
              placeholder="Write a comment..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-off-white placeholder-off-white/40 focus:outline-none focus:border-primary"
            />
            <button
              onClick={() => handleSubmitComment(post.id)}
              disabled={!commentText[post.id]?.trim() || submittingComment}
              className="px-4 py-2 bg-primary rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/80 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
          
          {/* Comments List */}
          {loadingComments[post.id] ? (
            <div className="flex items-center justify-center py-4 text-off-white/60">
              <Loader2 className="animate-spin mr-2" size={18} />
              Loading comments...
            </div>
          ) : postComments[post.id]?.length > 0 ? (
            postComments[post.id].map(comment => renderComment(comment))
          ) : (
            <p className="text-off-white/40 text-center py-4">No comments yet. Be the first to comment!</p>
          )}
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
              onClick={onViewNotifications}
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300 relative"
              title="Notifications"
            >
              <Bell size={24} />
              {unreadNotifications > 0 && (
                <span className="absolute top-2 right-2 w-5 h-5 bg-error rounded-full text-xs flex items-center justify-center text-white">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>
            <button
              onClick={onViewMessages}
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300 relative"
              title="Messages"
            >
              <MessageSquare size={24} />
              {unreadMessages > 0 && (
                <span className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full text-xs flex items-center justify-center text-white">
                  {unreadMessages > 9 ? '9+' : unreadMessages}
                </span>
              )}
            </button>
            <button
              onClick={onViewProfile}
              className="w-full h-16 rounded-xl bg-white/5 text-off-white/60 hover:bg-white/10 flex items-center justify-center transition-all duration-300"
              title="Profile"
            >
              <User size={24} />
            </button>
            <button
              onClick={onViewSettings}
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
            ) : posts.length === 0 ? (
              <div className="text-center text-off-white/60 py-8">
                <p className="text-4xl mb-2">📭</p>
                <p>No posts yet. Be the first to post!</p>
              </div>
            ) : (
              posts.map(renderPost)
            )}
          </div>

          {/* Load More */}
          {!loading && posts.length > 0 && (
            <div className="text-center py-8">
              <GlassButton 
                variant="secondary" 
                onClick={loadMorePosts}
                disabled={loadingMore || !hasMorePosts}
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="animate-spin mr-2 inline" size={18} />
                    Loading...
                  </>
                ) : hasMorePosts ? (
                  'Load More Posts'
                ) : (
                  'No more posts'
                )}
              </GlassButton>
            </div>
          )}
        </div>

        {/* Right Sidebar - Contextual Widgets */}
        <div className="w-80 flex-shrink-0 space-y-4 hidden xl:block">
          <div className="sticky top-4 space-y-4">
            {/* Create Community Button */}
            <GlassCard>
              <button
                onClick={() => setShowCreateCommunity(true)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary/20 hover:bg-primary/30 text-primary font-semibold rounded-lg transition-colors"
              >
                <Users size={20} />
                Create Community
              </button>
            </GlassCard>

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
                {liveActivities.map((activity, i) => (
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
          <button 
            onClick={onViewNotifications}
            className="flex flex-col items-center gap-1 text-off-white/60 relative"
          >
            <Bell size={24} />
            <span className="text-xs">Alerts</span>
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 right-0 w-4 h-4 bg-error rounded-full text-xs flex items-center justify-center text-white">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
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

      {/* Create Community Modal */}
      {showCreateCommunity && (
        <CommunityCreation
          onClose={() => setShowCreateCommunity(false)}
          onSuccess={(name) => {
            console.log(`Community created: ${name}`);
            setShowCreateCommunity(false);
          }}
        />
      )}
    </div>
  );
};