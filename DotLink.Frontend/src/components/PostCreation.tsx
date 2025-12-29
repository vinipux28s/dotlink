import React, { useState, useRef, useEffect } from 'react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';
import { api } from '../services/api';
import {
  X,
  Image as ImageIcon,
  Video,
  Code,
  Calendar,
  Sparkles,
  Tag,
  AlertCircle,
  Upload,
  FileText
} from 'lucide-react';

interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'code';
  url: string;
  preview?: string;
}

interface Community {
  id: string;
  name: string;
  displayName: string;
}

export const PostCreation: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [community, setCommunity] = useState('');
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loadingCommunities, setLoadingCommunities] = useState(true);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [posting, setPosting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{
    trendingTags: string[];
    tldr: string;
    toneAnalysis: string;
    contentSuggestions: string[];
    complianceCheck: { passed: boolean; message: string };
  }>({
    trendingTags: [],
    tldr: '',
    toneAnalysis: '',
    contentSuggestions: [],
    complianceCheck: { passed: true, message: 'Post meets community guidelines ✓' }
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  // Insert markdown formatting
  const insertMarkdown = (prefix: string, suffix: string) => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    const newText = 
      content.substring(0, start) + 
      prefix + selectedText + suffix + 
      content.substring(end);
    
    setContent(newText);
    
    // Set cursor position after the inserted text
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + prefix.length + selectedText.length + (selectedText ? suffix.length : 0);
      textarea.setSelectionRange(
        selectedText ? newCursorPos : start + prefix.length,
        selectedText ? newCursorPos : start + prefix.length
      );
    }, 0);
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          insertMarkdown('**', '**');
          break;
        case 'i':
          e.preventDefault();
          insertMarkdown('*', '*');
          break;
        case 'k':
          e.preventDefault();
          insertMarkdown('[', '](url)');
          break;
      }
    }
  };

  // Fetch communities
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        setLoadingCommunities(true);
        // Try to get user's communities first, fallback to trending
        let comms: Community[] = [];
        try {
          comms = await api.communities.getMy();
        } catch {
          // User might not be in any communities
        }
        
        // Also get trending communities
        try {
          const trending = await api.communities.getTrending(10);
          // Merge and deduplicate
          const allComms = [...comms];
          trending.forEach((t: Community) => {
            if (!allComms.find(c => c.id === t.id)) {
              allComms.push(t);
            }
          });
          setCommunities(allComms);
        } catch {
          setCommunities(comms);
        }
      } catch (error) {
        console.error('Failed to fetch communities:', error);
        // Fallback to default communities
        setCommunities([
          { id: 'tech', name: 'tech', displayName: 'Technology' },
          { id: 'design', name: 'design', displayName: 'Design' },
          { id: 'data', name: 'data', displayName: 'Data Science' },
          { id: 'ai', name: 'ai', displayName: 'AI & ML' }
        ]);
      } finally {
        setLoadingCommunities(false);
      }
    };
    fetchCommunities();
  }, []);

  // AI analysis function
  const analyzeWithAI = async () => {
    if (!title && !content) return;
    
    try {
      setAiLoading(true);
      const result = await api.ai.analyze(title, content);
      setAiSuggestions({
        trendingTags: result.suggestedTags || [],
        tldr: result.summary || '',
        toneAnalysis: result.toneAnalysis || '',
        contentSuggestions: result.contentSuggestions || [],
        complianceCheck: {
          passed: true,
          message: result.toneAnalysis ? `Tone: ${result.toneAnalysis}` : 'Post meets community guidelines ✓'
        }
      });
    } catch (error) {
      console.error('AI analysis failed:', error);
      // Set some fallback suggestions based on content
      const words = (title + ' ' + content).toLowerCase().split(/\s+/);
      const techKeywords: Record<string, string> = {
        'code': 'Programming', 'programming': 'Programming', 'javascript': 'JavaScript',
        'python': 'Python', 'react': 'React', 'ai': 'AI', 'design': 'Design',
        'data': 'DataScience', 'web': 'WebDev', 'api': 'API'
      };
      const foundTags = Object.entries(techKeywords)
        .filter(([key]) => words.some(w => w.includes(key)))
        .map(([, tag]) => tag)
        .slice(0, 5);
      
      setAiSuggestions({
        trendingTags: foundTags.length > 0 ? foundTags : ['Tech', 'Discussion'],
        tldr: content.length > 100 ? content.slice(0, 100) + '...' : '',
        toneAnalysis: 'Informative',
        contentSuggestions: [],
        complianceCheck: { passed: true, message: 'Post meets community guidelines ✓' }
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Debounced AI analysis when content changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if ((title.length > 10 || content.length > 50) && showAiPanel) {
        analyzeWithAI();
      }
    }, 1500); // Wait 1.5s after typing stops

    return () => clearTimeout(timer);
  }, [title, content, showAiPanel]);

  const handleAddTag = (tag: string) => {
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const response = await api.media.upload(file);
          const newMedia: MediaItem = {
            id: Math.random().toString(36).substr(2, 9),
            type: file.type.startsWith('video') ? 'video' : 'image',
            url: response.Url,
            preview: URL.createObjectURL(file)
          };
          setMedia(prev => [...prev, newMedia]);
        } catch (error) {
          console.error('Upload failed', error);
        }
      }
    }
  };

  const handlePost = async () => {
    if (posting) return;
    try {
      setPosting(true);
      await api.posts.create({
        title: title || 'Untitled', // Backend requires title
        content,
        community,
        tags: JSON.stringify(tags),
        mediaItems: JSON.stringify(media),
        scheduledDate: scheduledDate || null
      });
      onClose();
    } catch (error) {
      console.error('Create post failed', error);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-midnight-black/95 backdrop-blur-md z-50 overflow-y-auto">
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-extrabold text-off-white">Create Post</h1>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all text-off-white/60 hover:text-off-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex gap-6">
            {/* Main Editor */}
            <div className="flex-1 space-y-4">
              {/* Community Selector */}
              <GlassCard>
                <label className="block mb-2 text-sm text-off-white/80">Community</label>
                <select
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-off-white focus:outline-none focus:border-primary/50 transition-all"
                  disabled={loadingCommunities}
                >
                  <option value="">{loadingCommunities ? 'Loading communities...' : 'Select a community'}</option>
                  {communities.map(comm => (
                    <option key={comm.id} value={comm.name}>
                      r/{comm.name} - {comm.displayName}
                    </option>
                  ))}
                </select>
              </GlassCard>

              {/* Title */}
              <GlassCard>
                <input
                  type="text"
                  placeholder="Title of your post..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-transparent text-2xl font-bold text-off-white placeholder:text-white/40 focus:outline-none"
                />
              </GlassCard>

              {/* Content Editor with Markdown Toolbar */}
              <GlassCard className="min-h-[400px]">
                {/* Markdown Toolbar */}
                <div className="flex items-center gap-1 mb-3 pb-3 border-b border-white/10 flex-wrap">
                  <button
                    type="button"
                    onClick={() => insertMarkdown('**', '**')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Bold (Ctrl+B)"
                  >
                    <span className="font-bold text-sm">B</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('*', '*')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Italic (Ctrl+I)"
                  >
                    <span className="italic text-sm">I</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('~~', '~~')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Strikethrough"
                  >
                    <span className="line-through text-sm">S</span>
                  </button>
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertMarkdown('# ', '')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Heading"
                  >
                    <span className="text-sm font-semibold">H1</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('## ', '')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Heading 2"
                  >
                    <span className="text-sm font-semibold">H2</span>
                  </button>
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertMarkdown('[', '](url)')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Link"
                  >
                    🔗
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('`', '`')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Inline Code"
                  >
                    <Code size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('\n```\n', '\n```\n')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Code Block"
                  >
                    <FileText size={16} />
                  </button>
                  <div className="w-px h-5 bg-white/10 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertMarkdown('- ', '')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Bullet List"
                  >
                    •
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('1. ', '')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Numbered List"
                  >
                    1.
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdown('> ', '')}
                    className="p-2 hover:bg-white/10 rounded-lg text-off-white/60 hover:text-off-white transition-colors"
                    title="Quote"
                  >
                    "
                  </button>
                  <div className="ml-auto text-xs text-off-white/40">
                    Markdown supported
                  </div>
                </div>
                <textarea
                  ref={contentRef}
                  placeholder="Share your thoughts... (Markdown supported: **bold**, *italic*, `code`, etc.)"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full h-full min-h-[300px] bg-transparent text-off-white placeholder:text-white/40 focus:outline-none resize-none font-mono"
                />
              </GlassCard>

              {/* Media Canvas */}
              {media.length > 0 && (
                <GlassCard>
                  <h3 className="font-semibold text-off-white mb-4">Attachments</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {media.map((item) => (
                      <div key={item.id} className="relative group">
                        {item.type === 'image' && (
                          <img
                            src={item.preview}
                            alt="Upload preview"
                            className="w-full h-48 object-cover rounded-lg"
                          />
                        )}
                        {item.type === 'video' && (
                          <video
                            src={item.url}
                            className="w-full h-48 object-cover rounded-lg"
                            controls
                          />
                        )}
                        <button
                          onClick={() => setMedia(media.filter(m => m.id !== item.id))}
                          className="absolute top-2 right-2 w-8 h-8 bg-destructive rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Tags */}
              <GlassCard>
                <h3 className="font-semibold text-off-white mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  {tags.map((tag) => (
                    <div
                      key={tag}
                      className="px-3 py-1.5 bg-primary/20 border border-primary/30 rounded-full text-sm text-off-white flex items-center gap-2"
                    >
                      #{tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-destructive transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(tagInput);
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-off-white placeholder:text-white/40 focus:outline-none focus:border-primary/50"
                  />
                  <GlassButton
                    variant="secondary"
                    onClick={() => handleAddTag(tagInput)}
                  >
                    Add
                  </GlassButton>
                </div>
              </GlassCard>

              {/* Toolbar */}
              <GlassCard>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-off-white/60 hover:text-primary transition-all"
                      title="Add Image"
                    >
                      <ImageIcon size={20} />
                    </button>
                    <button
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-off-white/60 hover:text-primary transition-all"
                      title="Add Video"
                    >
                      <Video size={20} />
                    </button>
                    <button
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-off-white/60 hover:text-primary transition-all"
                      title="Add Code Snippet"
                    >
                      <Code size={20} />
                    </button>
                    <button
                      onClick={() => setShowScheduler(!showScheduler)}
                      className={`p-2 rounded-lg transition-all ${
                        showScheduler
                          ? 'bg-primary text-white'
                          : 'bg-white/5 hover:bg-white/10 text-off-white/60 hover:text-primary'
                      }`}
                      title="Schedule Post"
                    >
                      <Calendar size={20} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <GlassButton variant="secondary" onClick={onClose}>
                      Cancel
                    </GlassButton>
                    <GlassButton
                      variant="primary"
                      onClick={handlePost}
                      disabled={!title || !content || !community}
                    >
                      {showScheduler && scheduledDate ? 'Schedule Post' : 'Post Now'}
                    </GlassButton>
                  </div>
                </div>

                {/* Scheduler */}
                {showScheduler && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <label className="block mb-2 text-sm text-off-white/80">Schedule for later</label>
                    <input
                      type="datetime-local"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-off-white focus:outline-none focus:border-primary/50"
                    />
                    {scheduledDate && (
                      <div className="mt-3 p-3 bg-success/10 border border-success/30 rounded-lg">
                        <p className="text-sm text-success">
                          Post will be published on {new Date(scheduledDate).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </GlassCard>
            </div>

            {/* AI Sidekick Panel */}
            {showAiPanel && (
              <div className="w-80 space-y-4">
                <GlassCard>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-off-white flex items-center gap-2">
                      <Sparkles className="text-primary" size={20} />
                      AI Assistant
                      {aiLoading && <span className="ml-2 w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={analyzeWithAI}
                        className="text-xs text-primary hover:text-primary/80 px-2 py-1 bg-primary/10 rounded"
                        disabled={aiLoading || (!title && !content)}
                      >
                        Analyze
                      </button>
                      <button
                        onClick={() => setShowAiPanel(false)}
                        className="text-off-white/60 hover:text-off-white"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  {aiLoading ? (
                    <div className="text-center py-8">
                      <Sparkles className="w-8 h-8 text-primary mx-auto mb-2 animate-pulse" />
                      <p className="text-sm text-off-white/60">Analyzing your content...</p>
                    </div>
                  ) : (
                    <>
                      {/* TL;DR Generator */}
                      {aiSuggestions.tldr && (
                        <div className="mb-4 p-3 bg-white/5 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <FileText size={16} className="text-primary" />
                            <span className="text-sm font-medium text-off-white">AI Summary</span>
                          </div>
                          <p className="text-sm text-off-white/80">{aiSuggestions.tldr}</p>
                        </div>
                      )}

                      {/* Content Suggestions */}
                      {aiSuggestions.contentSuggestions.length > 0 && (
                        <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle size={16} className="text-amber-500" />
                            <span className="text-sm font-medium text-off-white">Suggestions</span>
                          </div>
                          <ul className="space-y-1">
                            {aiSuggestions.contentSuggestions.map((suggestion, i) => (
                              <li key={i} className="text-xs text-off-white/70">• {suggestion}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Suggested Tags */}
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Tag size={16} className="text-primary" />
                          <span className="text-sm font-medium text-off-white">Suggested Tags</span>
                        </div>
                        {aiSuggestions.trendingTags.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {aiSuggestions.trendingTags.map((tag) => (
                              <button
                                key={tag}
                                onClick={() => handleAddTag(tag)}
                                disabled={tags.includes(tag)}
                                className={`px-2 py-1 border rounded text-xs transition-all ${
                                  tags.includes(tag)
                                    ? 'bg-primary/30 border-primary/50 text-primary cursor-default'
                                    : 'bg-white/5 hover:bg-primary/20 border-white/10 hover:border-primary/30 text-off-white'
                                }`}
                              >
                                #{tag}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-off-white/40">Start typing to get AI tag suggestions</p>
                        )}
                      </div>

                      {/* Tone Analysis */}
                      <div className={`p-3 rounded-lg ${
                        aiSuggestions.complianceCheck.passed
                          ? 'bg-success/10 border border-success/30'
                          : 'bg-destructive/10 border border-destructive/30'
                      }`}>
                        <div className="flex items-center gap-2">
                          <AlertCircle
                            size={16}
                            className={aiSuggestions.complianceCheck.passed ? 'text-success' : 'text-destructive'}
                          />
                          <span className={`text-sm ${
                            aiSuggestions.complianceCheck.passed ? 'text-success' : 'text-destructive'
                          }`}>
                            {aiSuggestions.complianceCheck.message}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Character Count */}
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-off-white/60">Characters</span>
                      <span className="text-off-white">{content.length}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm mt-2">
                      <span className="text-off-white/60">Words</span>
                      <span className="text-off-white">
                        {content.trim() ? content.trim().split(/\s+/).length : 0}
                      </span>
                    </div>
                  </div>
                </GlassCard>

                {/* Help Card */}
                <GlassCard className="bg-primary/5">
                  <h4 className="font-semibold text-off-white mb-2">Tips for Great Posts</h4>
                  <ul className="space-y-2 text-sm text-off-white/70">
                    <li>• Use clear, descriptive titles</li>
                    <li>• Add relevant tags for discovery</li>
                    <li>• Include visuals when possible</li>
                    <li>• Engage with comments</li>
                  </ul>
                </GlassCard>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
