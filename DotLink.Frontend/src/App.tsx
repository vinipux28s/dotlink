import React, { useState, useEffect } from 'react';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { PostCreation } from './components/PostCreation';
import { UserProfile } from './components/UserProfile';
import { LoadingState } from './components/LoadingState';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Onboarding } from './components/Onboarding';
import { SettingsPage } from './components/SettingsPage';
import { MessagesPage } from './components/MessagesPage';
import { NotificationsPage } from './components/NotificationsPage';

type AppView = 'auth' | 'loading' | 'dashboard' | 'create-post' | 'profile' | 'onboarding' | 'settings' | 'messages' | 'notifications';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('auth');
  const [isInitialLoad, setIsInitialLoad] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
      setCurrentView('dashboard');
    }
  }, []);

  useEffect(() => {
    // Simulate initial load after authentication
    if (currentView === 'loading') {
      const timer = setTimeout(() => {
        setCurrentView('dashboard');
        setIsInitialLoad(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

  const handleAuthComplete = (shouldOnboard = false) => {
    if (shouldOnboard) {
      setCurrentView('onboarding');
    } else {
      setIsInitialLoad(true);
      setCurrentView('loading');
    }
  };

  const handleOnboardingComplete = () => {
    setIsInitialLoad(true);
    setCurrentView('loading');
  };

  const handleCreatePost = () => {
    setCurrentView('create-post');
  };

  const handleClosePostCreation = () => {
    setCurrentView('dashboard');
  };

  const handleViewProfile = () => {
    setCurrentView('profile');
  };

  const handleViewSettings = () => {
    setCurrentView('settings');
  };

  const handleViewMessages = () => {
    setCurrentView('messages');
  };

  const handleViewNotifications = () => {
    setCurrentView('notifications');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentView('auth');
  };

  // Render loading state
  if (currentView === 'loading') {
    return isInitialLoad ? <LoadingState /> : <SkeletonLoader />;
  }

  // Render authentication page
  if (currentView === 'auth') {
    return <AuthPage onComplete={handleAuthComplete} />;
  }

  // Render onboarding page
  if (currentView === 'onboarding') {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Render settings page
  if (currentView === 'settings') {
    return <SettingsPage onBack={handleBackToDashboard} onLogout={handleLogout} />;
  }

  // Render messages page
  if (currentView === 'messages') {
    return <MessagesPage onBack={handleBackToDashboard} />;
  }

  // Render notifications page
  if (currentView === 'notifications') {
    return <NotificationsPage onBack={handleBackToDashboard} />;
  }

  // Render post creation overlay
  if (currentView === 'create-post') {
    return (
      <>
        <Dashboard 
          onCreatePost={handleCreatePost} 
          onViewProfile={handleViewProfile} 
          onViewSettings={handleViewSettings}
          onViewMessages={handleViewMessages}
          onViewNotifications={handleViewNotifications}
        />
        <PostCreation onClose={handleClosePostCreation} />
      </>
    );
  }

  // Render profile page
  if (currentView === 'profile') {
    return <UserProfile isOwnProfile={true} onBack={handleBackToDashboard} />;
  }

  // Render main dashboard
  return (
    <Dashboard 
      onCreatePost={handleCreatePost} 
      onViewProfile={handleViewProfile} 
      onViewSettings={handleViewSettings}
      onViewMessages={handleViewMessages}
      onViewNotifications={handleViewNotifications}
    />
  );
}
