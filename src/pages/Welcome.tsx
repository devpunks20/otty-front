import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register, login, saveUser, apiUserToStoredUser } from '@/services/auth';

type AuthMode = 'login' | 'register';

export function Welcome() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    
    try {
      let user;
      if (mode === 'register') {
        user = await register(email, password, name);
      } else {
        user = await login(email, password);
      }
      
      // Cache user data in localStorage
      saveUser(apiUserToStoredUser(user));
      
      // Navigate to training
      navigate('/training');
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setError('');
  };

  const isFormValid = mode === 'register' 
    ? name.trim() && email.trim() && password.trim() && password.length >= 6
    : email.trim() && password.trim();

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 animate-fade-in"
      style={{ backgroundColor: '#FAFAFA' }}
    >
      {/* Logo and Mascot */}
      <div className="mb-4 md:mb-6 text-center">
        <img 
          src="/images/otter-heart.png" 
          alt="Otty Mascot"
          className="w-20 md:w-28 h-auto mx-auto mb-2 md:mb-3 animate-bounce-sm"
        />
        <div className="flex items-center justify-center gap-2 mb-1 md:mb-2">
          <img 
            src="/images/logo.jpg" 
            alt="Logo"
            className="w-8 md:w-10 h-8 md:h-10 rounded-lg md:rounded-xl"
          />
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-800">Otty ASL</h1>
        </div>
        <p className="text-gray-500 text-xs md:text-sm">Learn American Sign Language</p>
      </div>

      {/* Auth Card */}
      <div 
        className="w-full max-w-sm md:max-w-md bg-white rounded-2xl md:rounded-3xl p-5 md:p-8 shadow-lg"
        style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}
      >
        <h2 className="text-xl md:text-2xl font-bold text-gray-800 text-center mb-1 md:mb-2">
          {mode === 'login' ? 'Welcome Back! 👋' : 'Create Account 🎉'}
        </h2>
        <p className="text-gray-500 text-center text-sm md:text-base mb-4 md:mb-6">
          {mode === 'login' 
            ? 'Sign in to continue learning' 
            : 'Sign up to start your ASL journey'
          }
        </p>

        {/* Error Message */}
        {error && (
          <div className="mb-3 md:mb-4 p-2 md:p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs md:text-sm text-center animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name Input (Register only) */}
          {mode === 'register' && (
            <div className="mb-3 md:mb-4">
              <label className="block text-xs md:text-sm font-medium text-gray-600 mb-1.5 md:mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 md:px-4 py-2.5 md:py-3 border-2 border-gray-200 rounded-xl md:rounded-2xl text-sm md:text-base focus:outline-none focus:border-primary transition-colors"
                autoFocus={mode === 'register'}
              />
            </div>
          )}

          {/* Email Input */}
          <div className="mb-3 md:mb-4">
            <label className="block text-xs md:text-sm font-medium text-gray-600 mb-1.5 md:mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3 md:px-4 py-2.5 md:py-3 border-2 border-gray-200 rounded-xl md:rounded-2xl text-sm md:text-base focus:outline-none focus:border-primary transition-colors"
              autoFocus={mode === 'login'}
            />
          </div>

          {/* Password Input */}
          <div className="mb-4 md:mb-6">
            <label className="block text-xs md:text-sm font-medium text-gray-600 mb-1.5 md:mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Min 6 characters' : 'Enter password'}
              className="w-full px-3 md:px-4 py-2.5 md:py-3 border-2 border-gray-200 rounded-xl md:rounded-2xl text-sm md:text-base focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className={`
              w-full py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-base md:text-lg uppercase tracking-wide
              transition-all duration-200
              ${isFormValid && !isLoading
                ? 'bg-primary text-white hover:bg-primary-dark active:scale-[0.98]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }
            `}
            style={{
              boxShadow: isFormValid && !isLoading ? '0px 4px 0px #4BB000' : 'none'
            }}
          >
            {isLoading 
              ? 'Please wait...' 
              : mode === 'login' ? 'Sign In' : 'Create Account'
            }
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="mt-4 md:mt-6 text-center">
          <span className="text-gray-500 text-sm md:text-base">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button
            onClick={toggleMode}
            className="text-primary font-semibold hover:underline active:scale-95 text-sm md:text-base"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="mt-4 md:mt-6 flex gap-4 md:gap-6 text-center">
        <div className="flex flex-col items-center">
          <span className="text-xl md:text-2xl mb-0.5 md:mb-1">📚</span>
          <span className="text-xs md:text-sm text-gray-500">27 Lessons</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xl md:text-2xl mb-0.5 md:mb-1">🎥</span>
          <span className="text-xs md:text-sm text-gray-500">Video Guides</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xl md:text-2xl mb-0.5 md:mb-1">🏆</span>
          <span className="text-xs md:text-sm text-gray-500">Track Progress</span>
        </div>
      </div>
    </div>
  );
}
