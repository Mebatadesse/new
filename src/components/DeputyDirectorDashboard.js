import React, { useState, useEffect, useCallback } from 'react';
import './DeputyDirectorDashboard.css';

const DeputyDirectorDashboard = ({ user, activeTab, sidebarItems, onLogout }) => {
  const [requests, setRequests] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [approvedToday, setApprovedToday] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

  // Memoized fetch functions
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/deputy/requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
        
        // Calculate pending approvals
        const pending = data.requests.filter(req => 
          req.status === 'pending' && req.assignedTo === user.id
        ).length;
        setPendingApprovals(pending);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, user.id]);

  const fetchDashboardStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/deputy/dashboard-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setApprovedToday(data.approvedToday || 0);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  }, [API_BASE_URL]);

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/deputy/notifications`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
        setNotificationCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, [API_BASE_URL]);

  // Effect for fetching data based on activeTab
  useEffect(() => {
    const fetchData = async () => {
      if (activeTab === 'dashboard' || activeTab === 'request-history') {
        await fetchRequests();
        await fetchDashboardStats();
      }
      if (activeTab === 'notifications') {
        await fetchNotifications();
      }
    };

    fetchData();
  }, [activeTab, fetchRequests, fetchDashboardStats, fetchNotifications, filter]);

  const handleApproveRequest = async (requestId, action) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/deputy/requests/${requestId}/review`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: action, // 'approve' or 'reject'
          comments: '',
          reviewedBy: user.id
        })
      });
      
      if (response.ok) {
        // Refresh the requests list
        fetchRequests();
        fetchDashboardStats();
        
        // Show success message
        alert(`Request ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
      } else {
        alert('Failed to process request');
      }
    } catch (error) {
      console.error('Error processing request:', error);
      alert('Error processing request');
    }
  };

  // ACTUALLY USED markNotificationAsRead function
  const markNotificationAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/deputy/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Refresh notifications after marking as read
      fetchNotifications();
      
      // Update badge count
      setNotificationCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
      alert('Error marking notification as read');
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/deputy/notifications/mark-all-read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Refresh notifications
      fetchNotifications();
      setNotificationCount(0);
      alert('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      alert('Error marking notifications as read');
    }
  };

  const getFilteredRequests = useCallback(() => {
    const now = new Date();
    let filteredRequests = [...requests];

    if (filter === 'today') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filteredRequests = filteredRequests.filter(req => 
        new Date(req.createdAt) >= today
      );
    } else if (filter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredRequests = filteredRequests.filter(req => 
        new Date(req.createdAt) >= weekAgo
      );
    } else if (filter === 'month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      filteredRequests = filteredRequests.filter(req => 
        new Date(req.createdAt) >= monthAgo
      );
    }

    return filteredRequests;
  }, [requests, filter]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Get pending requests
  const pendingRequests = requests.filter(req => 
    req.status === 'pending' && req.assignedTo === user.id
  );

  return (
    <div className="deputy-dashboard-container">
      <div className="deputy-header">
        <h2>Deputy Director Dashboard</h2>
        <p className="deputy-role">Welcome, {user.name} - Deputy Director</p>
        <p className="deputy-dept">{user.department}</p>
        {notificationCount > 0 && (
          <div className="notification-badge">
            {notificationCount} new notification{notificationCount !== 1 ? 's' : ''}
          </div>
        )}
      </div>
      
      <div className="deputy-content">
        {activeTab === 'dashboard' && (
          <div className="deputy-card">
            <h3>Deputy Director's Overview</h3>
            <p>Operational oversight and departmental coordination</p>
            
            <div className="deputy-stats-grid">
              <div className="deputy-stat-card">
                <div className="deputy-stat-icon">📋</div>
                <div className="deputy-stat-value">{pendingApprovals}</div>
                <div className="deputy-stat-label">Pending Approvals</div>
              </div>
              <div className="deputy-stat-card">
                <div className="deputy-stat-icon">✅</div>
                <div className="deputy-stat-value">{approvedToday}</div>
                <div className="deputy-stat-label">Approved Today</div>
              </div>
              <div className="deputy-stat-card">
                <div className="deputy-stat-icon">🏢</div>
                <div className="deputy-stat-value">0</div>
                <div className="deputy-stat-label">Departments Managed</div>
              </div>
              <div className="deputy-stat-card">
                <div className="deputy-stat-icon">⏰</div>
                <div className="deputy-stat-value">0</div>
                <div className="deputy-stat-label">Overdue Requests</div>
              </div>
            </div>
            
            {/* Pending Requests Section */}
            <div className="deputy-pending-requests">
              <h4>Pending Approvals</h4>
              {loading ? (
                <div className="loading">Loading requests...</div>
              ) : pendingRequests.length === 0 ? (
                <p className="no-data">No pending requests</p>
              ) : (
                <div className="requests-list">
                  {pendingRequests
                    .slice(0, 5) // Show only first 5
                    .map(request => (
                      <div key={request._id} className="request-item">
                        <div className="request-info">
                          <div className="request-title">{request.title}</div>
                          <div className="request-meta">
                            From: {request.fromUser?.name || 'Head Director'} | 
                            Submitted: {formatDate(request.createdAt)}
                          </div>
                          <div className="request-description">{request.description}</div>
                        </div>
                        <div className="request-actions">
                          <button 
                            className="btn-approve"
                            onClick={() => handleApproveRequest(request._id, 'approve')}
                          >
                            Approve
                          </button>
                          <button 
                            className="btn-reject"
                            onClick={() => handleApproveRequest(request._id, 'reject')}
                          >
                            Reject
                          </button>
                          <button 
                            className="btn-view"
                            onClick={() => {/* Implement view details */}}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    ))
                  }
                </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'notifications' && (
          <div className="deputy-card">
            <div className="notifications-header">
              <h3>Deputy Director Notifications</h3>
              {notifications.length > 0 && notificationCount > 0 && (
                <button 
                  className="btn-mark-all-read"
                  onClick={markAllNotificationsAsRead}
                >
                  Mark All as Read
                </button>
              )}
            </div>
            <div className="deputy-notifications-list">
              {loading ? (
                <div className="loading">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="notification-item">
                  <div className="notification-icon">📭</div>
                  <div className="notification-content">
                    <div className="notification-title">No Notifications</div>
                    <div className="notification-text">You're all caught up!</div>
                  </div>
                </div>
              ) : (
                <>
                  {notifications.map(notification => (
                    <div 
                      key={notification._id} 
                      className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                      onClick={() => !notification.read && markNotificationAsRead(notification._id)}
                    >
                      <div className="notification-icon">
                        {notification.type === 'request_update' ? '📋' : 
                         notification.type === 'alert' ? '⚠️' : '📢'}
                      </div>
                      <div className="notification-content">
                        <div className="notification-title">{notification.title}</div>
                        <div className="notification-text">{notification.message}</div>
                        <div className="notification-time">
                          {formatDate(notification.createdAt)}
                          {!notification.read && (
                            <span className="unread-dot"></span>
                          )}
                        </div>
                      </div>
                      {!notification.read && (
                        <button 
                          className="btn-mark-read"
                          onClick={(e) => {
                            e.stopPropagation();
                            markNotificationAsRead(notification._id);
                          }}
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'request-history' && (
          <div className="deputy-card">
            <h3>Deputy Director Request History</h3>
            <div className="deputy-filter-section">
              <button 
                className={`deputy-filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button 
                className={`deputy-filter-btn ${filter === 'today' ? 'active' : ''}`}
                onClick={() => setFilter('today')}
              >
                Today
              </button>
              <button 
                className={`deputy-filter-btn ${filter === 'week' ? 'active' : ''}`}
                onClick={() => setFilter('week')}
              >
                This Week
              </button>
              <button 
                className={`deputy-filter-btn ${filter === 'month' ? 'active' : ''}`}
                onClick={() => setFilter('month')}
              >
                This Month
              </button>
            </div>
            
            <div className="deputy-table-container">
              {loading ? (
                <div className="loading">Loading requests...</div>
              ) : getFilteredRequests().length === 0 ? (
                <p className="no-data">No request history available</p>
              ) : (
                <table className="requests-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Title</th>
                      <th>From</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredRequests().map(request => (
                      <tr key={request._id}>
                        <td>{request.requestId || request._id?.substring(0, 8) || 'N/A'}</td>
                        <td>{request.title}</td>
                        <td>{request.fromUser?.name || 'Head Director'}</td>
                        <td>{formatDate(request.createdAt)}</td>
                        <td>
                          <span className={`status-badge status-${request.status}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            className="btn-view-small"
                            onClick={() => {/* Implement view details */}}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeputyDirectorDashboard;