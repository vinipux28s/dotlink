import React, { useState } from 'react';
import { GlassInput } from './GlassInput';
import { GlassButton } from './GlassButton';
import { Eye, EyeOff, Fingerprint, Mail, Lock, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

type AuthView = 'login' | 'register' | 'recover-identify' | 'recover-verify' | 'recover-reset';

export const AuthPage: React.FC<{ onComplete: (shouldOnboard?: boolean) => void }> = ({ onComplete }) => {
  const [view, setView] = useState<AuthView>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
    verificationCode: '',
    newPassword: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<Record<string, string>>({});

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    
    // Real-time validation
    if (field === 'email' && value) {
      if (validateEmail(value)) {
        setSuccess({ ...success, email: 'Valid email' });
        setErrors({ ...errors, email: '' });
      } else {
        setErrors({ ...errors, email: 'Invalid email format' });
        setSuccess({ ...success, email: '' });
      }
    }
    
    if (field === 'password' && value && view === 'register') {
      if (value.length >= 8) {
        setSuccess({ ...success, password: 'Strong password' });
        setErrors({ ...errors, password: '' });
      } else {
        setErrors({ ...errors, password: 'At least 8 characters' });
        setSuccess({ ...success, password: '' });
      }
    }
  };

  const handleLogin = async () => {
    if (formData.email && formData.password) {
      try {
        const response = await api.auth.login({ term: formData.email, password: formData.password });
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user)); // Assuming response has user info
        onComplete(false);
      } catch (error: any) {
        setErrors({ ...errors, form: error.message });
      }
    }
  };

  const handleRegister = async () => {
    if (formData.email && formData.password && formData.username) {
      try {
        await api.auth.register({ 
          email: formData.email, 
          password: formData.password,
          username: formData.username,
          firstName: formData.username, // Using username as first name for now
          lastName: '' 
        });
        
        // Auto login after register
        const response = await api.auth.login({ term: formData.email, password: formData.password });
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        
        onComplete(true);
      } catch (error: any) {
        setErrors({ ...errors, form: error.message });
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email || errors.email) return;
    setLoading(true);
    try {
      await api.auth.forgotPassword(formData.email);
      setSuccess({ ...success, form: 'Recovery email sent! Check your inbox.' });
      setView('recover-verify');
    } catch (error: any) {
      setErrors({ ...errors, form: error.message || 'Failed to send recovery email' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = () => {
    // In a real implementation, the backend would validate the code and return a reset token
    // For now, using the code as the reset token
    if (formData.verificationCode.length === 6) {
      setResetToken(formData.verificationCode);
      setView('recover-reset');
    }
  };

  const handleResetPassword = async () => {
    if (!formData.newPassword || formData.newPassword !== formData.confirmPassword) return;
    setLoading(true);
    try {
      await api.auth.resetPassword(resetToken, formData.newPassword);
      setSuccess({ ...success, form: 'Password reset successfully! Please log in.' });
      setFormData({ ...formData, password: '', newPassword: '', confirmPassword: '', verificationCode: '' });
      setView('login');
    } catch (error: any) {
      setErrors({ ...errors, form: error.message || 'Failed to reset password' });
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setLoading(true);
    try {
      await api.auth.forgotPassword(formData.email);
      setSuccess({ ...success, form: 'New code sent!' });
    } catch (error: any) {
      setErrors({ ...errors, form: error.message || 'Failed to resend code' });
    } finally {
      setLoading(false);
    }
  };

  const renderDataMesh = () => (
    <div className="relative w-full h-full bg-gradient-to-br from-midnight-black via-primary/5 to-midnight-black overflow-hidden">
      {/* Animated grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>
      
      {/* Floating particles */}
      <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary rounded-full animate-pulse" />
      <div className="absolute top-1/2 left-1/3 w-3 h-3 bg-success rounded-full animate-pulse delay-100" />
      <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-primary rounded-full animate-pulse delay-200" />
      <div className="absolute bottom-1/4 left-1/2 w-2 h-2 bg-success rounded-full animate-pulse delay-300" />
      
      {/* Central glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      
      {/* Branding */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <h1 className="text-8xl font-extrabold bg-gradient-to-r from-primary via-success to-primary bg-clip-text text-transparent">
          DOTLINK
        </h1>
        <p className="mt-4 text-xl text-off-white/60">The Future of Social Connection</p>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-4xl font-extrabold text-off-white mb-2">Welcome Back</h2>
        <p className="text-off-white/60">Sign in to continue to DotLink</p>
        {errors.form && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mt-4 text-sm">
            {errors.form}
          </div>
        )}
        {success.form && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-lg mt-4 text-sm">
            {success.form}
          </div>
        )}
      </div>

      <GlassInput
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={formData.email}
        onChange={(e) => handleInputChange('email', e.target.value)}
        error={errors.email}
        success={success.email}
      />

      <div className="relative">
        <GlassInput
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => handleInputChange('password', e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[42px] text-off-white/60 hover:text-off-white"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <button
        onClick={() => setView('recover-identify')}
        className="text-sm text-primary hover:text-primary/80 transition-colors"
      >
        Forgot your password?
      </button>

      <div className="space-y-3">
        <GlassButton variant="primary" className="w-full" onClick={handleLogin}>
          <Mail size={18} className="inline mr-2" />
          Sign In
        </GlassButton>

        <GlassButton variant="secondary" className="w-full">
          <Fingerprint size={18} className="inline mr-2" />
          Use Biometric
        </GlassButton>
      </div>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-midnight-black text-off-white/60">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <GlassButton variant="pill" className="w-full">
          <svg className="w-5 h-5 inline mr-2" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google
        </GlassButton>

        <GlassButton variant="pill" className="w-full">
          <svg className="w-5 h-5 inline mr-2" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          Github
        </GlassButton>
      </div>

      <p className="text-center text-off-white/60">
        Don't have an account?{' '}
        <button onClick={() => setView('register')} className="text-primary hover:text-primary/80">
          Sign up
        </button>
      </p>
    </div>
  );

  const renderRegister = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-4xl font-extrabold text-off-white mb-2">Create Account</h2>
        <p className="text-off-white/60">Join DotLink today</p>
        {errors.form && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mt-4 text-sm">
            {errors.form}
          </div>
        )}
        {success.form && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-lg mt-4 text-sm">
            {success.form}
          </div>
        )}
      </div>

      <GlassInput
        label="Username"
        placeholder="dotlink_user"
        value={formData.username}
        onChange={(e) => handleInputChange('username', e.target.value)}
      />

      <GlassInput
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={formData.email}
        onChange={(e) => handleInputChange('email', e.target.value)}
        error={errors.email}
        success={success.email}
      />

      <div className="relative">
        <GlassInput
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => handleInputChange('password', e.target.value)}
          error={errors.password}
          success={success.password}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[42px] text-off-white/60 hover:text-off-white"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <GlassButton variant="primary" className="w-full" onClick={handleRegister}>
        Create Account
      </GlassButton>

      <p className="text-center text-off-white/60">
        Already have an account?{' '}
        <button onClick={() => setView('login')} className="text-primary hover:text-primary/80">
          Sign in
        </button>
      </p>
    </div>
  );

  const renderRecoverIdentify = () => (
    <div className="space-y-6">
      <button
        onClick={() => setView('login')}
        className="flex items-center text-off-white/60 hover:text-off-white transition-colors"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back to login
      </button>

      <div>
        <h2 className="text-4xl font-extrabold text-off-white mb-2">Reset Password</h2>
        <p className="text-off-white/60">Step 1 of 3: Identify your account</p>
      </div>

      <GlassInput
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        value={formData.email}
        onChange={(e) => handleInputChange('email', e.target.value)}
        error={errors.email}
        success={success.email}
      />

      {errors.form && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm">
          {errors.form}
        </div>
      )}
      {success.form && (
        <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-lg text-sm">
          {success.form}
        </div>
      )}

      <GlassButton
        variant="primary"
        className="w-full"
        onClick={handleForgotPassword}
        disabled={!formData.email || !!errors.email || loading}
      >
        {loading ? 'Sending...' : 'Continue'}
      </GlassButton>
    </div>
  );

  const renderRecoverVerify = () => (
    <div className="space-y-6">
      <button
        onClick={() => setView('recover-identify')}
        className="flex items-center text-off-white/60 hover:text-off-white transition-colors"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back
      </button>

      <div>
        <h2 className="text-4xl font-extrabold text-off-white mb-2">Verify Identity</h2>
        <p className="text-off-white/60">Step 2 of 3: Enter the code sent to {formData.email}</p>
      </div>

      <GlassInput
        label="Verification Code"
        placeholder="000000"
        value={formData.verificationCode}
        onChange={(e) => handleInputChange('verificationCode', e.target.value)}
        maxLength={6}
      />

      {errors.form && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm">
          {errors.form}
        </div>
      )}

      <GlassButton
        variant="primary"
        className="w-full"
        onClick={handleVerifyCode}
        disabled={formData.verificationCode.length !== 6}
      >
        Verify Code
      </GlassButton>

      <button 
        className="w-full text-center text-primary hover:text-primary/80 text-sm disabled:opacity-50"
        onClick={handleResendCode}
        disabled={loading}
      >
        {loading ? 'Sending...' : 'Resend code'}
      </button>
    </div>
  );

  const renderRecoverReset = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-4xl font-extrabold text-off-white mb-2">New Password</h2>
        <p className="text-off-white/60">Step 3 of 3: Create a new password</p>
      </div>

      <div className="relative">
        <GlassInput
          label="New Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={formData.newPassword}
          onChange={(e) => handleInputChange('newPassword', e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[42px] text-off-white/60 hover:text-off-white"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <GlassInput
        label="Confirm Password"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        value={formData.confirmPassword}
        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
      />

      {errors.form && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm">
          {errors.form}
        </div>
      )}
      {success.form && (
        <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-lg text-sm">
          {success.form}
        </div>
      )}

      <GlassButton
        variant="primary"
        className="w-full"
        onClick={handleResetPassword}
        disabled={!formData.newPassword || formData.newPassword !== formData.confirmPassword || loading}
      >
        <Lock size={18} className="inline mr-2" />
        {loading ? 'Resetting...' : 'Reset Password'}
      </GlassButton>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Left: Data Mesh Visualization (60%) */}
      <div className="hidden lg:block lg:w-[60%]">
        {renderDataMesh()}
      </div>

      {/* Right: Auth Form (40%) */}
      <div className="w-full lg:w-[40%] flex items-center justify-center p-8 bg-midnight-black">
        <div className="w-full max-w-md">
          {view === 'login' && renderLogin()}
          {view === 'register' && renderRegister()}
          {view === 'recover-identify' && renderRecoverIdentify()}
          {view === 'recover-verify' && renderRecoverVerify()}
          {view === 'recover-reset' && renderRecoverReset()}
        </div>
      </div>
    </div>
  );
};
