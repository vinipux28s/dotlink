import React, { useState } from 'react';
import { GlassInput } from './GlassInput';
import { GlassButton } from './GlassButton';
import { api } from '../services/api';
import { User, MapPin, Globe, Code, ArrowRight, Check, Sparkles, Rocket } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    location: '',
    website: '',
    skills: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    setError(''); // Clear error on input
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      await api.request('/user', {
        method: 'PUT',
        body: JSON.stringify({
          newFirstName: formData.firstName,
          newLastName: formData.lastName,
          newBio: formData.bio,
          location: formData.location,
          website: formData.website,
          skills: formData.skills
        })
      });
      onComplete();
    } catch (error: any) {
      console.error('Onboarding failed:', error);
      setError(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const renderStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20 rotate-3 hover:rotate-6 transition-transform">
          <User size={40} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white">Welcome to DotLink!</h2>
        <p className="text-white/60 mt-2 text-lg">Let's set up your profile to get you started.</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <GlassInput
          label="First Name"
          placeholder="Jane"
          value={formData.firstName}
          onChange={(e) => handleInputChange('firstName', e.target.value)}
        />
        <GlassInput
          label="Last Name"
          placeholder="Doe"
          value={formData.lastName}
          onChange={(e) => handleInputChange('lastName', e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-white/80 font-medium ml-1">Bio</label>
        <textarea
          className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all resize-none h-32 focus:ring-1 focus:ring-primary/50"
          placeholder="I'm a software engineer passionate about..."
          value={formData.bio}
          onChange={(e) => handleInputChange('bio', e.target.value)}
        />
      </div>

      <GlassButton 
        variant="primary" 
        className="w-full flex items-center justify-center gap-2 py-4 text-lg font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
        onClick={nextStep}
        disabled={!formData.firstName || !formData.lastName}
      >
        Continue <ArrowRight size={20} />
      </GlassButton>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-secondary to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-secondary/20 -rotate-3 hover:-rotate-6 transition-transform">
          <Globe size={40} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white">Where are you based?</h2>
        <p className="text-white/60 mt-2 text-lg">Help others find you by adding your location.</p>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <MapPin className="absolute left-4 top-[42px] text-white/40 group-focus-within:text-primary transition-colors" size={20} />
          <GlassInput
            label="Location"
            className="pl-12"
            placeholder="San Francisco, CA"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
          />
        </div>

        <div className="relative group">
          <Globe className="absolute left-4 top-[42px] text-white/40 group-focus-within:text-primary transition-colors" size={20} />
          <GlassInput
            label="Website"
            className="pl-12"
            placeholder="https://yourwebsite.com"
            value={formData.website}
            onChange={(e) => handleInputChange('website', e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <GlassButton variant="ghost" onClick={prevStep} className="flex-1 py-4">
          Back
        </GlassButton>
        <GlassButton variant="primary" onClick={nextStep} className="flex-1 flex items-center justify-center gap-2 py-4 font-semibold shadow-lg shadow-primary/20">
          Continue <ArrowRight size={20} />
        </GlassButton>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-gradient-to-br from-accent to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-accent/20 rotate-3 hover:rotate-6 transition-transform">
          <Sparkles size={40} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white">Show off your skills</h2>
        <p className="text-white/60 mt-2 text-lg">What are you good at?</p>
      </div>

      <div className="space-y-4">
        <div className="relative group">
          <Code className="absolute left-4 top-[42px] text-white/40 group-focus-within:text-primary transition-colors" size={20} />
          <GlassInput
            label="Skills"
            className="pl-12"
            placeholder="React, TypeScript, .NET, Design..."
            value={formData.skills}
            onChange={(e) => handleInputChange('skills', e.target.value)}
          />
        </div>
        <p className="text-sm text-white/40 px-2 flex items-center gap-2">
          <Sparkles size={14} />
          Separate skills with commas. These will appear on your profile.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center animate-in fade-in slide-in-from-top-2">
          {error}
        </div>
      )}

      <div className="flex gap-4 pt-8">
        <GlassButton variant="ghost" onClick={prevStep} className="flex-1 py-4">
          Back
        </GlassButton>
        <GlassButton 
          variant="primary" 
          onClick={handleSubmit} 
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 py-4 font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
        >
          {loading ? 'Launching...' : 'Complete Setup'} 
          {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> : <Rocket size={20} />}
        </GlassButton>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] animate-pulse duration-[10000ms]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-secondary/10 rounded-full blur-[120px] animate-pulse duration-[10000ms] delay-1000" />
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Progress Steps */}
        <div className="flex justify-between mb-12 px-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2 relative">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                  i <= step 
                    ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30 scale-110' 
                    : 'bg-white/5 border-white/10 text-white/40'
                }`}
              >
                {i < step ? <Check size={20} /> : i}
              </div>
              {i < 3 && (
                <div className={`absolute top-5 left-10 w-[calc(100%+2rem)] h-0.5 transition-all duration-500 -z-10 ${
                  i < step ? 'bg-primary' : 'bg-white/10'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
          {/* Decorative top border */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-50" />
          
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};
