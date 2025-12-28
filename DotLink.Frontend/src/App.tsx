import React, { useState, useEffect } from 'react';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { PostCreation } from './components/PostCreation';
import { UserProfile } from './components/UserProfile';
import { LoadingState } from './components/LoadingState';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Onboarding } from './components/Onboarding';
import { SettingsPage } from './components/SettingsPage';

type AppView = 'auth' | 'loading' | 'dashboard' | 'create-post' | 'profile' | 'onboarding' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('auth');
  const [isInitialLoad, setIsInitialLoad] = useState(false);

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

  // Render post creation overlay
  if (currentView === 'create-post') {
    return (
      <>
        <Dashboard onCreatePost={handleCreatePost} onViewProfile={handleViewProfile} onViewSettings={handleViewSettings} />
        <PostCreation onClose={handleClosePostCreation} />
      </>
    );
  }

  // Render profile page
  if (currentView === 'profile') {
    return <UserProfile isOwnProfile={true} onBack={handleBackToDashboard} />;
  }

  // Render main dashboard
  return <Dashboard onCreatePost={handleCreatePost} onViewProfile={handleViewProfile} onViewSettings={handleViewSettings} />;
}
