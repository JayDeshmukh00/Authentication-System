import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register, isAuthenticated, loading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState(0); // 0–4 password strength

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) clearError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  // Password strength meter
  useEffect(() => {
    const p = formData.password;
    let score = 0;
    if (p.length >= 6) score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
    if (/[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
    setStrength(score);
  }, [formData.password]);

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthClass = ['', 'strength-weak', 'strength-fair', 'strength-good', 'strength-strong'];

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    else if (formData.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!formData.email.trim()) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) errs.email = 'Enter a valid email';
    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Minimum 6 characters';
    if (formData.password !== formData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }
    const success = await register(formData.name, formData.email, formData.password);
    if (success) navigate('/dashboard', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">⬡</div>
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join Vaultify — it's free</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span className="alert-icon">⚠</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="auth-form">
          <div className={`form-group ${formErrors.name ? 'has-error' : ''}`}>
            <label htmlFor="name">Full Name</label>
            <input
              id="name" name="name" type="text" autoComplete="name"
              placeholder="Jane Doe"
              value={formData.name} onChange={handleChange}
            />
            {formErrors.name && <span className="field-error">{formErrors.name}</span>}
          </div>

          <div className={`form-group ${formErrors.email ? 'has-error' : ''}`}>
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email" autoComplete="email"
              placeholder="you@example.com"
              value={formData.email} onChange={handleChange}
            />
            {formErrors.email && <span className="field-error">{formErrors.email}</span>}
          </div>

          <div className={`form-group ${formErrors.password ? 'has-error' : ''}`}>
            <label htmlFor="password">
              Password
              <button type="button" className="show-pass-btn"
                onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </label>
            <input
              id="password" name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password" placeholder="Min. 6 characters"
              value={formData.password} onChange={handleChange}
            />
            {/* Password strength bar */}
            {formData.password && (
              <div className="strength-bar-wrap">
                <div className={`strength-bar ${strengthClass[strength]}`}>
                  {[1,2,3,4].map((i) => (
                    <div key={i} className={`strength-segment ${i <= strength ? 'filled' : ''}`} />
                  ))}
                </div>
                <span className={`strength-label ${strengthClass[strength]}`}>
                  {strengthLabel[strength]}
                </span>
              </div>
            )}
            {formErrors.password && <span className="field-error">{formErrors.password}</span>}
          </div>

          <div className={`form-group ${formErrors.confirmPassword ? 'has-error' : ''}`}>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword" name="confirmPassword" type="password"
              autoComplete="new-password" placeholder="••••••••"
              value={formData.confirmPassword} onChange={handleChange}
            />
            {formErrors.confirmPassword && <span className="field-error">{formErrors.confirmPassword}</span>}
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <span className="btn-spinner" /> : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>

      <div className="auth-bg-orb orb-1" />
      <div className="auth-bg-orb orb-2" />
    </div>
  );
};

export default RegisterPage;
