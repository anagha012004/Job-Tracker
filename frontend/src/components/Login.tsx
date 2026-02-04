import React, { useState } from 'react';
import { api } from '../api';

interface Props {
  onLogin: (token: string, email: string) => void;
  switchToRegister: () => void;
}

const Login: React.FC<Props> = ({ onLogin, switchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await api.login(email, password);
      localStorage.setItem('token', response.data.token);
      onLogin(response.data.token, response.data.user.email);
    } catch (error) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Welcome Back</h2>
        <p className="subtitle">Sign in to your account and continue your journey</p>
        
        {error && <div className="error">{error}</div>}
        
        <div className="input-group">
          <input
            type="email"
            placeholder="✉ Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="input-group">
          <input
            type="password"
            placeholder="🔒 Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span style={{display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '10px'}}>⟳</span>
              Signing In...
            </>
          ) : (
            <>🚀 Sign In</>
          )}
        </button>
        
        <div className="divider">
          <span>or</span>
        </div>
        
        <p className="auth-switch">
          Don't have an account?
          <button type="button" className="link-btn" onClick={switchToRegister}>
            ✨ Create Account
          </button>
        </p>
      </form>
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;