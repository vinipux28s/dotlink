import React, { useState } from 'react';
import { GlassInput } from './GlassInput';
import { GlassButton } from './GlassButton';
import { api } from '../services/api';
import { User, MapPin, Globe, Code, ArrowRight, Check } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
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
  };

  const handleSubmit = async () => {
    setLoading(true);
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
    } catch (error) {
      console.error('Onboarding failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const renderStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <User size={32} className="text-primary" />
        </div>
        <h2 className="text-3xl font-bold text-off-white">Let's get to know you</h2>
        <p className="text-off-white/60 mt-2">Tell us a bit about yourself</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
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
        <label className="block text-off-white/80">Bio</label>
        <textarea
          className="w-full px-4 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-off-white placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all resize-none h-32"
          placeholder="I'm a software engineer passionate about..."
          value={formData.bio}
          onChange={(e) => handleInputChange('bio', e.target.value)}
        />
      </div>

      <GlassButton 
        variant="primary" 
        className="w-full flex items-center justify-center gap-2"
        onClick={nextStep}
        disabled={!formData.firstName || !formData.lastName}
      >
        Continue <ArrowRight size={18} />
      </GlassButton>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Globe size={32} className="text-secondary" />
        </div>
        <h2 className="text-3xl font-bold text-off-white">Where can we find you?</h2>
        <p className="text-off-white/60 mt-2">Add your location and website</p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-off-white/40" size={20} />
          <GlassInput
            className="pl-12"
            placeholder="San Francisco, CA"
            value={formData.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
          />
        </div>

        <div className="relative">
          <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-off-white/40" size={20} />
          <GlassInput
            className="pl-12"
            placeholder="https://yourwebsite.com"
            value={formData.website}
            onChange={(e) => handleInputChange('website', e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-4">
        <GlassButton variant="ghost" onClick={prevStep} className="flex-1">
          Back
        </GlassButton>
        <GlassButton variant="primary" onClick={nextStep} className="flex-1 flex items-center justify-center gap-2">
          Continue <ArrowRight size={18} />
        </GlassButton>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Code size={32} className="text-accent" />
        </div>
        <h2 className="text-3xl font-bold text-off-white">What are your skills?</h2>
        <p className="text-off-white/60 mt-2">List your top skills (comma separated)</p>
      </div>

      <div className="space-y-2">
        <GlassInput
          placeholder="React, TypeScript, .NET, Design..."
          value={formData.skills}
          onChange={(e) => handleInputChange('skills', e.target.value)}
        />
        <p className="text-xs text-off-white/40 px-2">
          These will be displayed on your profile to help others find you.
        </p>
      </div>

      <div className="flex gap-4 mt-8">
        <GlassButton variant="ghost" onClick={prevStep} className="flex-1">
          Back
        </GlassButton>
        <GlassButton 
          variant="primary" 
          onClick={handleSubmit} 
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2"
        >
          {loading ? 'Saving...' : 'Complete Setup'} <Check size={18} />
        </GlassButton>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-midnight-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Progress Bar */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((i) => (
            <div 
              key={i} 
              className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? 'bg-primary' : 'bg-white/10'
              }`} 
            />
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </div>
      </div>
    </div>
  );
};
