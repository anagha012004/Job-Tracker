import React, { useState } from 'react';
import { api } from '../api';

interface Props {
  onLogin: (token: string, email: string) => void;
  switchToLogin: () => void;
}

const Register: React.FC<Props> = ({ onLogin, switchToLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const checkPasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 6) strength++;
    if (pwd.match(/[a-z]/) && pwd.match(/[A-Z]/)) strength++;
    if (pwd.match(/\d/)) strength++;
    if (pwd.match(/[^\w\s]/)) strength++;
    setPasswordStrength(strength);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await api.register(email, password);
      localStorage.setItem('token', response.data.token);
      onLogin(response.data.token, response.data.user.email);
    } catch (error) {
      setError('Registration failed. Email may already exist.');
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    const colors = ['#ff4757', '#ff6b6b', '#ffa502', '#2ed573'];
    return colors[passwordStrength - 1] || '#ff4757';
  };

  const getStrengthText = () => {
    const texts = ['Weak', 'Fair', 'Good', 'Strong'];
    return texts[passwordStrength - 1] || 'Too Short';
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <p className="subtitle">Join us to track your job applications and boost your career</p>
        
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
            placeholder="🔒 Create a strong password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              checkPasswordStrength(e.target.value);
            }}
            required
            minLength={6}
          />
          {password && (
            <div style={{
              marginTop: '10px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '120px',
                height: '4px',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${(passwordStrength / 4) * 100}%`,
                  height: '100%',
                  background: getStrengthColor(),
                  transition: 'all 0.3s ease'
                }}></div>
              </div>
              <span style={{ color: getStrengthColor(), fontWeight: '500' }}>
                {getStrengthText()}
              </span>
            </div>
          )}
        </div>
        
        <div className="input-group">
          <input
            type="password"
            placeholder="✓ Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            style={{
              borderColor: confirmPassword && password !== confirmPassword ? 
                'rgba(255, 71, 87, 0.5)' : 'rgba(255, 255, 255, 0.15)'
            }}
          />
          {confirmPassword && password !== confirmPassword && (
            <div style={{
              marginTop: '6px',
              fontSize: '13px',
              color: '#ff4757'
            }}>
              ⚠ Passwords don't match
            </div>
          )}
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span style={{display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '10px'}}>⟳</span>
              Creating Account...
            </>
          ) : (
            <>🎆 Create Account</>
          )}
        </button>
        
        <div className="divider">
          <span>or</span>
        </div>
        
        <p className="auth-switch">
          Already have an account?
          <button type="button" className="link-btn" onClick={switchToLogin}>
            🚀 Sign In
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

export default Register;