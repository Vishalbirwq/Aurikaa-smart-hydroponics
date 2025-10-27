import React, { useState } from 'react';
import { AuthDetails } from '../types';

interface LoginViewProps {
  onAuth: (details: AuthDetails) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onAuth }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (mode === 'signup' && !name)) return;
    setIsLoading(true);
    
    // Simulate network delay for authentication
    setTimeout(() => {
      onAuth({ mode, email, pass: password, name: mode === 'signup' ? name : undefined });
      setIsLoading(false);
    }, 1000);
  };

  const toggleMode = () => {
    setMode(prevMode => prevMode === 'signin' ? 'signup' : 'signin');
    // Clear fields on mode switch
    setEmail('');
    setPassword('');
    setName('');
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M17.721 3.854A.75.75 0 0017 3H3a.75.75 0 00-.721.854l1.406 8.435a.75.75 0 00.721.661h1.545a.75.75 0 000-1.5H5.06l-1.054-6.326h11.988l-1.054 6.326h-.895a.75.75 0 000 1.5h1.545a.75.75 0 00.721-.661L17.721 3.854z" />
                  <path fillRule="evenodd" d="M3.75 13a.75.75 0 000 1.5h12.5a.75.75 0 000-1.5H3.75zM8 15.5a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5H8.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
                </svg>
                <h1 className="text-3xl font-bold text-slate-800">AURIKAA Hydroponics</h1>
            </div>
          <p className="text-slate-500">
            {mode === 'signin' ? 'Sign in to access your smart controller.' : 'Create an account to get started.'}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-600">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                placeholder="John Doe"
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-600">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-600">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              placeholder="••••••••"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-slate-400 disabled:cursor-wait"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                mode === 'signin' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </div>
        </form>
        <div className="text-center text-sm">
          <button onClick={toggleMode} className="font-medium text-emerald-600 hover:text-emerald-500">
            {mode === 'signin' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
       <footer className="text-center mt-8 text-sm text-slate-400">
        <p>&copy; {new Date().getFullYear()} AURIKAA Systems. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LoginView;
