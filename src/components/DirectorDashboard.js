import React from 'react';
import './DirectorDashboard.css';

const DirectorDashboard = ({ user, activeTab, sidebarItems, onLogout }) => {
  return (
    <div className="director-dashboard-container">
      <div className="director-content">
        {activeTab === 'dashboard' && (
          <div className="director-card">
            <h3>Director's Overview</h3>
            <p>Strategic overview and executive monitoring</p>
            
            <div className="director-stats-grid">
              <div className="director-stat-card">
                <div className="director-stat-icon">👑</div>
                <div className="director-stat-value">0</div>
                <div className="director-stat-label">Total Department Requests</div>
              </div>
              <div className="director-stat-card">
                <div className="director-stat-icon">📈</div>
                <div className="director-stat-value">0%</div>
                <div className="director-stat-label">Approval Rate</div>
              </div>
              <div className="director-stat-card">
                <div className="director-stat-icon">💰</div>
                <div className="director-stat-value">0</div>
                <div className="director-stat-label">Total Budget Approved</div>
              </div>
              <div className="director-stat-card">
                <div className="director-stat-icon">⏱️</div>
                <div className="director-stat-value">0</div>
                <div className="director-stat-label">Avg. Processing Days</div>
              </div>
            </div>
            
            <div className="director-summary-section">
              <h4>Executive Summary</h4>
              <div className="director-summary-cards">
                <div className="director-summary-card">
                  <h5>Summary Information</h5>
                  <p>Summary data will appear here</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div className="director-card">
            <h3>Director Notifications</h3>
            <div className="director-notifications-list">
              <div className="director-notification-item">
                <div className="director-notification-icon">📢</div>
                <div className="director-notification-content">
                  <div className="director-notification-title">No notifications</div>
                  <div className="director-notification-text">You're all caught up</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'request-history' && (
          <div className="director-card">
            <h3>Director Request History</h3>
            <div className="director-filter-section">
              <button className="director-filter-btn active">All</button>
              <button className="director-filter-btn">Approved</button>
              <button className="director-filter-btn">Pending</button>
              <button className="director-filter-btn">Rejected</button>
            </div>
            
            <div className="director-table-container">
              <p>No request history available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DirectorDashboard;