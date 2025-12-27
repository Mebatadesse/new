import React from 'react';
import './ProfessionalDashboard.css';

const ProfessionalDashboard = ({ user, activeTab, sidebarItems, onLogout }) => {
  return (
    <div className="professional-dashboard-container">
      <div className="professional-header">
        <h2>Professional Staff Dashboard</h2>
        <p className="professional-role">Welcome, {user.name} - Professional Staff</p>
        <p className="professional-dept">{user.department}</p>
      </div>
      
      <div className="professional-content">
        {activeTab === 'dashboard' && (
          <div className="professional-card">
            <h3>Professional Overview</h3>
            <p>Technical assessments and professional reviews</p>
            
            <div className="professional-stats-grid">
              <div className="professional-stat-card">
                <div className="professional-stat-icon">🔍</div>
                <div className="professional-stat-value">0</div>
                <div className="professional-stat-label">Technical Reviews</div>
              </div>
              <div className="professional-stat-card">
                <div className="professional-stat-icon">📝</div>
                <div className="professional-stat-value">0</div>
                <div className="professional-stat-label">Reports Due</div>
              </div>
              <div className="professional-stat-card">
                <div className="professional-stat-icon">✅</div>
                <div className="professional-stat-value">0%</div>
                <div className="professional-stat-label">Review Accuracy</div>
              </div>
              <div className="professional-stat-card">
                <div className="professional-stat-icon">🎯</div>
                <div className="professional-stat-value">0</div>
                <div className="professional-stat-label">Completed Assessments</div>
              </div>
            </div>
            
            <div className="professional-assignment-section">
              <h4>Current Assignments</h4>
              <div className="professional-assignment-cards">
                <div className="professional-assignment-card">
                  <h5>No Current Assignments</h5>
                  <p>New assignments will appear here</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div className="professional-card">
            <h3>Professional Notifications</h3>
            <div className="professional-notifications-list">
              <div className="professional-notification-item">
                <div className="professional-notification-icon">📢</div>
                <div className="professional-notification-content">
                  <div className="professional-notification-title">No notifications</div>
                  <div className="professional-notification-text">You're all caught up</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'request-history' && (
          <div className="professional-card">
            <h3>Professional Review History</h3>
            <div className="professional-filter-section">
              <button className="professional-filter-btn active">All</button>
              <button className="professional-filter-btn">My Reviews</button>
              <button className="professional-filter-btn">Technical Assessments</button>
              <button className="professional-filter-btn">Security Reviews</button>
            </div>
            
            <div className="professional-table-container">
              <p>No review history available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfessionalDashboard;