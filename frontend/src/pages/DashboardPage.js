import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile } from '../services/api';

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editName, setEditName] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Fetch full profile from protected API on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile(data.user);
        setEditName(data.user.name);
      } catch {
        // Token may have expired — AuthContext interceptor handles storage cleanup
      } finally {
        setLoadingProfile(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!editName.trim() || editName.trim() === profile?.name) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      const data = await updateProfile(editName.trim());
      setProfile(data.user);
      setSaveMsg('✓ Name updated');
      setEditing(false);
      setTimeout(() => setSaveMsg(''), 3000);
    } catch (err) {
      setSaveMsg('✗ Update failed');
    } finally {
      setSaving(false);
    }
  };

  const displayUser = profile || user;
  const joined = displayUser?.createdAt
    ? new Date(displayUser.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  const token = localStorage.getItem('authToken');
  const tokenPreview = token ? `${token.slice(0, 28)}...` : '—';

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <div className="dashboard-banner">
        <div className="banner-left">
          <p className="banner-eyebrow">Welcome back</p>
          <h1 className="banner-title">
            {displayUser?.name?.split(' ')[0]} <span className="wave">👋</span>
          </h1>
          <p className="banner-sub">Your account is secure and active.</p>
        </div>
        <div className="banner-avatar">
          {displayUser?.name?.charAt(0).toUpperCase()}
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Profile Card */}
        <div className="dash-card profile-card">
          <div className="card-header">
            <h2 className="card-title">Profile</h2>
            {!editing && (
              <button className="card-action-btn" onClick={() => setEditing(true)}>Edit</button>
            )}
          </div>

          {loadingProfile ? (
            <div className="card-loading">
              <div className="skeleton" style={{ width: '60%', height: 18, marginBottom: 12 }} />
              <div className="skeleton" style={{ width: '80%', height: 14 }} />
            </div>
          ) : (
            <div className="profile-fields">
              <div className="profile-field">
                <span className="field-label">Name</span>
                {editing ? (
                  <div className="edit-row">
                    <input
                      className="inline-input"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                    />
                    <button className="save-btn" onClick={handleSave} disabled={saving}>
                      {saving ? '…' : 'Save'}
                    </button>
                    <button className="cancel-btn" onClick={() => { setEditing(false); setEditName(profile?.name || ''); }}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <span className="field-value">{displayUser?.name}</span>
                )}
              </div>
              <div className="profile-field">
                <span className="field-label">Email</span>
                <span className="field-value">{displayUser?.email}</span>
              </div>
              <div className="profile-field">
                <span className="field-label">Member Since</span>
                <span className="field-value">{joined}</span>
              </div>
              {saveMsg && <p className="save-feedback">{saveMsg}</p>}
            </div>
          )}
        </div>

        {/* Session Card */}
        <div className="dash-card session-card">
          <div className="card-header">
            <h2 className="card-title">Active Session</h2>
            <span className="status-badge">● Live</span>
          </div>
          <div className="session-info">
            <div className="session-row">
              <span className="field-label">JWT Token</span>
              <code className="token-preview">{tokenPreview}</code>
            </div>
            <div className="session-row">
              <span className="field-label">Storage</span>
              <span className="field-value">localStorage</span>
            </div>
            <div className="session-row">
              <span className="field-label">Expires</span>
              <span className="field-value">7 days from login</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>
            Sign Out of All Sessions
          </button>
        </div>

        {/* Concepts Card */}
        <div className="dash-card concepts-card">
          
         
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
