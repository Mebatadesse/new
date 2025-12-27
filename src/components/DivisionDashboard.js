import React from 'react';
import './DivisionDashboard.css';

const DivisionDashboard = ({ user, activeTab, sidebarItems, onLogout }) => {
  return (
    <div className="division-dashboard-container">
      <div className="division-header">
        <h2>Division Head Dashboard</h2>
        <p className="division-role">Welcome, {user.name} - Division Head</p>
        <p className="division-dept">{user.department}</p>
      </div>
      
      <div className="division-content">
        {activeTab === 'dashboard' && (
          <div className="division-card">
            <h3>Division Overview</h3>
            <p>Division management and operational monitoring</p>
            
            <div className="division-stats-grid">
              <div className="division-stat-card">
                <div className="division-stat-icon">👥</div>
                <div className="division-stat-value">0</div>
                <div className="division-stat-label">Team Members</div>
              </div>
              <div className="division-stat-card">
                <div className="division-stat-icon">📈</div>
                <div className="division-stat-value">0%</div>
                <div className="division-stat-label">Productivity Rate</div>
              </div>
              <div className="division-stat-card">
                <div className="division-stat-icon">📋</div>
                <div className="division-stat-value">0</div>
                <div className="division-stat-label">Active Projects</div>
              </div>
              <div className="division-stat-card">
                <div className="division-stat-icon">🎯</div>
                <div className="division-stat-value">0%</div>
                <div className="division-stat-label">Goals Achieved</div>
              </div>
            </div>
            
            <div className="division-activity-section">
              <h4>Division Activity</h4>
              <div className="division-activity-cards">
                <div className="division-activity-card">
                  <h5>Activity Information</h5>
                  <p>Activity data will appear here</p>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div className="division-card">
            <h3>Division Head Notifications</h3>
            <div className="division-notifications-list">
              <div className="division-notification-item">
                <div className="division-notification-icon">📢</div>
                <div className="division-notification-content">
                  <div className="division-notification-title">No notifications</div>
                  <div className="division-notification-text">You're all caught up</div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'request-history' && (
          <div className="division-card">
            <h3>Division Request History</h3>
            <div className="division-filter-section">
              <button className="division-filter-btn active">All</button>
              <button className="division-filter-btn">Team Requests</button>
              <button className="division-filter-btn">Project Related</button>
              <button className="division-filter-btn">Resource Allocation</button>
            </div>
            
            <div className="division-table-container">
              <p>No request history available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DivisionDashboard;