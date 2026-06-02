import React, { useState, useEffect } from 'react';
import { GlassCard } from './GlassCard';
import { GlassButton } from './GlassButton';
import { GlassInput } from './GlassInput';
import { api } from '../services/api';
import { 
  User, 
  Settings, 
  Bell, 
  Shield, 
  Palette, 
  LogOut, 
  Trash2, 
  Save,
  Check,
  Globe,
  MapPin,
  Code,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Smartphone
} from 'lucide-react';

interface SettingsPageProps {
  onBack: () => void;
  onLogout: () => void;
}

type SettingsTab = 'profile' | 'account' | 'notifications' | 'privacy' | 'appearance';

export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack, onLogout }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [user, setUser] = useState<any>(null);

  // Form States
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    website: '',
    skills: ''
  });

  const [accountForm, setAccountForm] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [notifications, setNotifications] = useState({
    emailDigest: true,
    newFollowers: true,
    mentions: true,
    productUpdates: false,
    pushEnabled: true
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showOnlineStatus: true,
    allowMessages: 'everyone'
  });

  const [appearance, setAppearance] = useState(() => {
    const saved = localStorage.getItem('appearance');
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      accentColor: 'purple',
      reducedMotion: false
    };
  });

  // Apply appearance settings
  useEffect(() => {
    localStorage.setItem('appearance', JSON.stringify(appearance));

    // Apply Theme
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (appearance.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(appearance.theme);
    }

    // Apply Accent Color
    const colors: Record<string, string> = {
      purple: '#8B5CF6',
      blue: '#3B82F6',
      green: '#22C55E',
      orange: '#F97316',
      pink: '#EC4899'
    };
    
    const color = colors[appearance.accentColor] || colors.purple;
    root.style.setProperty('--primary', color);
    
    // Also update the RGB values if needed by Tailwind opacity modifiers
    // Assuming Tailwind uses hex, but sometimes it needs r g b
    // For now, just setting --primary should work if globals.css uses it directly
  }, [appearance]);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const userData = await api.auth.me();
      setUser(userData);
      setProfileForm({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        bio: userData.bio || '',
        location: userData.location || '',
        website: userData.website || '',
        skills: userData.skills || ''
      });
      setAccountForm(prev => ({ ...prev, email: userData.email || '' }));
    } catch (error) {
      console.error('Failed to fetch user settings', error);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      await api.request('/user', {
        method: 'PUT',
        body: JSON.stringify({
          newFirstName: profileForm.firstName,
          newLastName: profileForm.lastName,
          newBio: profileForm.bio,
          location: profileForm.location,
          website: profileForm.website,
          skills: profileForm.skills
        })
      });
      showSuccess('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (accountForm.newPassword !== accountForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }
    if (!accountForm.currentPassword || !accountForm.newPassword) {
      alert('Please fill in all password fields');
      return;
    }
    setLoading(true);
    try {
      await api.users.changePassword(accountForm.currentPassword, accountForm.newPassword);
      showSuccess('Password changed successfully');
      setAccountForm(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (error: any) {
      alert(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmail = async () => {
    setLoading(true);
    try {
      await api.users.updateProfile({ email: accountForm.email });
      showSuccess('Email updated successfully');
    } catch (error: any) {
      alert(error.message || 'Failed to update email');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const renderSidebar = () => (
    <div className="w-64 space-y-2">
      <button
        onClick={() => setActiveTab('profile')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          activeTab === 'profile' ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        }`}
      >
        <User size={20} />
        <span>Profile</span>
      </button>
      <button
        onClick={() => setActiveTab('account')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          activeTab === 'account' ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        }`}
      >
        <Settings size={20} />
        <span>Account</span>
      </button>
      <button
        onClick={() => setActiveTab('notifications')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          activeTab === 'notifications' ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        }`}
      >
        <Bell size={20} />
        <span>Notifications</span>
      </button>
      <button
        onClick={() => setActiveTab('privacy')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          activeTab === 'privacy' ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        }`}
      >
        <Shield size={20} />
        <span>Privacy</span>
      </button>
      <button
        onClick={() => setActiveTab('appearance')}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          activeTab === 'appearance' ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        }`}
      >
        <Palette size={20} />
        <span>Appearance</span>
      </button>
      
      <div className="pt-8 mt-8 border-t border-border">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );

  const renderProfileTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Public Profile</h2>
          <p className="text-muted-foreground">Manage how others see you on DotLink</p>
        </div>
        <GlassButton onClick={handleSaveProfile} disabled={loading} className="flex items-center gap-2">
          {loading ? 'Saving...' : <><Save size={18} /> Save Changes</>}
        </GlassButton>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <GlassInput
          label="First Name"
          value={profileForm.firstName}
          onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
        />
        <GlassInput
          label="Last Name"
          value={profileForm.lastName}
          onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-foreground/80 text-sm font-medium">Bio</label>
        <textarea
          className="w-full px-4 py-3 bg-card backdrop-blur-md border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-all resize-none h-32"
          value={profileForm.bio}
          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
          placeholder="Tell the world about yourself..."
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="relative">
          <MapPin className="absolute left-4 top-[42px] text-muted-foreground" size={18} />
          <GlassInput
            label="Location"
            className="pl-10"
            value={profileForm.location}
            onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
          />
        </div>
        <div className="relative">
          <Globe className="absolute left-4 top-[42px] text-muted-foreground" size={18} />
          <GlassInput
            label="Website"
            className="pl-10"
            value={profileForm.website}
            onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
          />
        </div>
      </div>

      <div className="relative">
        <Code className="absolute left-4 top-[42px] text-muted-foreground" size={18} />
        <GlassInput
          label="Skills (comma separated)"
          className="pl-10"
          value={profileForm.skills}
          onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
        />
      </div>
    </div>
  );

  const renderAccountTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Account Settings</h2>
        <p className="text-muted-foreground">Manage your login and security preferences</p>
      </div>

      <div className="p-6 bg-card rounded-2xl border border-border space-y-6">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Mail size={20} className="text-primary" /> Email Address
        </h3>
        <div className="flex gap-4">
          <GlassInput
            className="flex-1"
            value={accountForm.email}
            onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
          />
          <GlassButton variant="secondary" onClick={handleUpdateEmail} disabled={loading}>Update</GlassButton>
        </div>
      </div>

      <div className="p-6 bg-card rounded-2xl border border-border space-y-6">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Lock size={20} className="text-primary" /> Change Password
        </h3>
        <GlassInput
          type="password"
          placeholder="Current Password"
          value={accountForm.currentPassword}
          onChange={(e) => setAccountForm({ ...accountForm, currentPassword: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-4">
          <GlassInput
            type="password"
            placeholder="New Password"
            value={accountForm.newPassword}
            onChange={(e) => setAccountForm({ ...accountForm, newPassword: e.target.value })}
          />
          <GlassInput
            type="password"
            placeholder="Confirm New Password"
            value={accountForm.confirmPassword}
            onChange={(e) => setAccountForm({ ...accountForm, confirmPassword: e.target.value })}
          />
        </div>
        <div className="flex justify-end">
          <GlassButton variant="secondary" onClick={handleChangePassword} disabled={loading}>Update Password</GlassButton>
        </div>
      </div>

      <div className="p-6 bg-red-500/10 rounded-2xl border border-red-500/20 space-y-4">
        <h3 className="text-lg font-semibold text-red-400 flex items-center gap-2">
          <Trash2 size={20} /> Danger Zone
        </h3>
        <p className="text-muted-foreground text-sm">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <GlassButton className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border-red-500/30">
          Delete Account
        </GlassButton>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Notifications</h2>
        <p className="text-muted-foreground">Choose what you want to be notified about</p>
      </div>

      <div className="space-y-4">
        {[
          { id: 'emailDigest', label: 'Weekly Email Digest', desc: 'Get a summary of top posts and news' },
          { id: 'newFollowers', label: 'New Followers', desc: 'Notify me when someone follows me' },
          { id: 'mentions', label: 'Mentions & Replies', desc: 'Notify me when I am mentioned or replied to' },
          { id: 'productUpdates', label: 'Product Updates', desc: 'News about DotLink features and updates' },
          { id: 'pushEnabled', label: 'Push Notifications', desc: 'Enable push notifications on this device' }
        ].map((item) => (
          <div key={item.id} className="flex items-center justify-between p-4 bg-card rounded-xl border border-border">
            <div>
              <h4 className="text-foreground font-medium">{item.label}</h4>
              <p className="text-muted-foreground text-sm">{item.desc}</p>
            </div>
            <button
              onClick={() => setNotifications({ ...notifications, [item.id]: !notifications[item.id as keyof typeof notifications] })}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                notifications[item.id as keyof typeof notifications] ? 'bg-primary' : 'bg-secondary'
              }`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                notifications[item.id as keyof typeof notifications] ? 'left-7' : 'left-1'
              }`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Privacy & Safety</h2>
        <p className="text-muted-foreground">Control who can see your profile and content</p>
      </div>

      <div className="space-y-6">
        <div className="p-6 bg-card rounded-2xl border border-border space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Profile Visibility</h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setPrivacy({ ...privacy, profileVisibility: 'public' })}
              className={`p-4 rounded-xl border text-left transition-all ${
                privacy.profileVisibility === 'public' 
                  ? 'bg-primary/20 border-primary text-foreground' 
                  : 'bg-transparent border-border text-muted-foreground hover:bg-accent'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Globe size={18} />
                <span className="font-medium">Public</span>
              </div>
              <p className="text-xs opacity-70">Anyone can see your profile and posts</p>
            </button>
            <button
              onClick={() => setPrivacy({ ...privacy, profileVisibility: 'private' })}
              className={`p-4 rounded-xl border text-left transition-all ${
                privacy.profileVisibility === 'private' 
                  ? 'bg-primary/20 border-primary text-foreground' 
                  : 'bg-transparent border-border text-muted-foreground hover:bg-accent'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Lock size={18} />
                <span className="font-medium">Private</span>
              </div>
              <p className="text-xs opacity-70">Only followers can see your activity</p>
            </button>
          </div>
        </div>

        <div className="p-6 bg-card rounded-2xl border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Online Status</h3>
              <p className="text-muted-foreground text-sm">Show when you are active</p>
            </div>
            <button
              onClick={() => setPrivacy({ ...privacy, showOnlineStatus: !privacy.showOnlineStatus })}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                privacy.showOnlineStatus ? 'bg-success' : 'bg-secondary'
              }`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                privacy.showOnlineStatus ? 'left-7' : 'left-1'
              }`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppearanceTab = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">Appearance</h2>
        <p className="text-muted-foreground">Customize your DotLink experience</p>
      </div>

      <div className="p-6 bg-card rounded-2xl border border-border space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Theme</h3>
        <div className="grid grid-cols-3 gap-4">
          {['dark', 'light', 'system'].map((theme) => (
            <button
              key={theme}
              onClick={() => setAppearance({ ...appearance, theme })}
              className={`p-4 rounded-xl border text-center transition-all ${
                appearance.theme === theme
                  ? 'bg-primary/20 border-primary text-foreground'
                  : 'bg-transparent border-border text-muted-foreground hover:bg-accent'
              }`}
            >
              {theme === 'dark' && <Moon className="mx-auto mb-2" size={24} />}
              {theme === 'light' && <Sun className="mx-auto mb-2" size={24} />}
              {theme === 'system' && <Smartphone className="mx-auto mb-2" size={24} />}
              <span className="capitalize">{theme}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 bg-card rounded-2xl border border-border space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Accent Color</h3>
        <div className="flex gap-4">
          {['purple', 'blue', 'green', 'orange', 'pink'].map((color) => (
            <button
              key={color}
              onClick={() => setAppearance({ ...appearance, accentColor: color })}
              className={`w-10 h-10 rounded-full border-2 transition-all ${
                appearance.accentColor === color ? 'border-foreground scale-110' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: `var(--color-${color}, ${color})` }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <GlassButton onClick={onBack} variant="ghost" className="p-2">
            <Settings className="rotate-90" size={20} /> Back
          </GlassButton>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        </div>

        {successMsg && (
          <div className="fixed top-6 right-6 bg-success/20 border border-success/50 text-success px-6 py-3 rounded-xl backdrop-blur-md animate-in slide-in-from-top-4 fade-in z-50 flex items-center gap-2">
            <Check size={18} /> {successMsg}
          </div>
        )}

        <div className="flex gap-8">
          {renderSidebar()}
          
          <div className="flex-1">
            <GlassCard className="min-h-[600px] p-8">
              {activeTab === 'profile' && renderProfileTab()}
              {activeTab === 'account' && renderAccountTab()}
              {activeTab === 'notifications' && renderNotificationsTab()}
              {activeTab === 'privacy' && renderPrivacyTab()}
              {activeTab === 'appearance' && renderAppearanceTab()}
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};
