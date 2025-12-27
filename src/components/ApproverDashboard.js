import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './ApproverDashboard.css';

const ApproverDashboard = ({ user, activeTab }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showFormView, setShowFormView] = useState(false);
  const [filters, setFilters] = useState({
    category: 'all',
    priority: 'all',
    dateRange: 'all',
    searchTerm: '',
    status: 'all'
  });
  const [approvalComment, setApprovalComment] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [formData, setFormData] = useState({});
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardData, setForwardData] = useState({
    forwardToRole: '',
    forwardingComment: '',
    forwardType: 'approve_and_forward'
  });
  
  const API_BASE_URL = 'http://localhost:5001/api';
  
  // Allowed roles for forwarding
  const allowedRoles = ['Deputy Director', 'Director', 'Division Head', 'Expert'];
  
  // Show temporary notification
  const showTempNotification = useCallback((message, type = 'info') => {
    setNotificationMessage({ text: message, type });
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
      setNotificationMessage('');
    }, 5000);
  }, []);

  // Fetch ALL requests from backend (including requester submissions)
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/requests`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        const processedRequests = (result.data || []).map(request => ({
          ...request,
          submitterName: request.submitterName || request.requesterName || request.user?.name || 'Unknown',
          department: request.department || request.user?.department || 'General',
          requesterId: request.requesterId || request.user?._id || request.userId,
          formData: typeof request.formData === 'string' 
            ? JSON.parse(request.formData) 
            : request.formData || {}
        }));
        
        setRequests(processedRequests);
      } else {
        console.error('Error fetching requests:', result.message);
        showTempNotification('Failed to load requests', 'error');
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
      showTempNotification('Network error loading requests', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, showTempNotification]);

  // Load requests when active tab changes
  useEffect(() => {
    if (activeTab === 'dashboard' || activeTab === 'pending' || 
        activeTab === 'approved' || activeTab === 'rejected' || 
        activeTab === 'all-requests' || activeTab === 'notifications' ||
        activeTab === 'forwarded') {
      fetchRequests();
    }
  }, [activeTab, fetchRequests]);

  // Dashboard metrics calculations
  const calculateMetrics = useCallback((requests) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const pendingRequests = requests.filter(r => r.status === 'pending');
    
    const approvedToday = requests.filter(r => {
      if (r.status !== 'approved') return false;
      const approvedDate = new Date(r.updatedAt || r.createdAt);
      return approvedDate >= today;
    });
    
    const approvedWeek = requests.filter(r => {
      if (r.status !== 'approved') return false;
      const approvedDate = new Date(r.updatedAt || r.createdAt);
      return approvedDate >= weekAgo;
    });
    
    const rejectedToday = requests.filter(r => {
      if (r.status !== 'rejected') return false;
      const rejectedDate = new Date(r.updatedAt || r.createdAt);
      return rejectedDate >= today;
    });
    
    const rejectedWeek = requests.filter(r => {
      if (r.status !== 'rejected') return false;
      const rejectedDate = new Date(r.updatedAt || r.createdAt);
      return rejectedDate >= weekAgo;
    });
    
    // Find aging requests (pending > 3 days)
    const agingRequests = pendingRequests.filter(r => {
      const createdDate = new Date(r.createdAt);
      const daysDiff = (today - createdDate) / (1000 * 60 * 60 * 24);
      return daysDiff > 3;
    });
    
    // Find longest waiting request
    const longestWaiting = pendingRequests.length > 0 ? 
      pendingRequests.reduce((oldest, current) => {
        const oldestDate = new Date(oldest.createdAt);
        const currentDate = new Date(current.createdAt);
        return currentDate < oldestDate ? current : oldest;
      }) : null;
    
    return {
      pending: pendingRequests.length,
      approved: requests.filter(r => r.status === 'approved').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
      forwarded: requests.filter(r => r.status === 'forwarded').length,
      total: requests.length,
      urgent: requests.filter(r => r.priority === 'urgent' && r.status === 'pending').length,
      approvedToday: approvedToday.length,
      approvedWeek: approvedWeek.length,
      rejectedToday: rejectedToday.length,
      rejectedWeek: rejectedWeek.length,
      agingRequests: agingRequests.length,
      longestWaiting: longestWaiting
    };
  }, []);

  // Helper functions
  const getStatusBadge = useCallback((status) => {
    const statusConfig = {
      pending: { class: 'status-pending', label: 'Pending', emoji: '⏳' },
      approved: { class: 'status-approved', label: 'Approved', emoji: '✅' },
      rejected: { class: 'status-rejected', label: 'Rejected', emoji: '❌' },
      'in-progress': { class: 'status-in-progress', label: 'In Progress', emoji: '🔄' },
      completed: { class: 'status-completed', label: 'Completed', emoji: '✅' },
      forwarded: { class: 'status-forwarded', label: 'Forwarded', emoji: '↪️' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  }, []);

  const getPriorityBadge = useCallback((priority) => {
    const priorityConfig = {
      urgent: { class: 'priority-urgent', label: 'Urgent', emoji: '🔴' },
      high: { class: 'priority-high', label: 'High', emoji: '🟠' },
      medium: { class: 'priority-medium', label: 'Medium', emoji: '🟡' },
      low: { class: 'priority-low', label: 'Low', emoji: '🟢' }
    };

    const config = priorityConfig[priority] || priorityConfig.medium;
    return (
      <span className={`priority-badge ${config.class}`}>
        {config.emoji} {config.label}
      </span>
    );
  }, []);

  const formatDate = useCallback((date, includeTime = true) => {
    if (!date) return 'N/A';
    try {
      const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      };
      
      if (includeTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
      }
      
      return new Date(date).toLocaleDateString('en-US', options);
    } catch (error) {
      return 'Invalid Date';
    }
  }, []);

  const calculateDaysAgo = useCallback((date) => {
    if (!date) return 0;
    const givenDate = new Date(date);
    const today = new Date();
    const diffTime = Math.abs(today - givenDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, []);

  // Update request status
  const updateRequestStatus = useCallback(async (requestId, status, comment = '') => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({ 
          status: status,
          ...(comment && { approvalComment: comment }),
          updatedAt: new Date().toISOString(),
          reviewedBy: user?.name || 'Head Director',
          reviewedAt: new Date().toISOString()
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(`Request ${status} successfully`, 'success');
        await fetchRequests();
        if (showFormView) {
          setShowFormView(false);
          setSelectedRequest(null);
        }
      } else {
        console.error('Error updating request:', result.message);
        showTempNotification('Failed to update request', 'error');
      }
    } catch (error) {
      console.error('Error updating request:', error);
      showTempNotification('Network error updating request', 'error');
    } finally {
      setLoading(false);
      setApprovalComment('');
    }
  }, [API_BASE_URL, showTempNotification, fetchRequests, user, showFormView]);

  // Forward request to selected role
  const forwardRequestToRole = useCallback(async (requestId, role, comment = '', forwardType = 'approve_and_forward') => {
    setLoading(true);
    try {
      // First, approve the request if needed
      if (forwardType === 'approve_and_forward') {
        await updateRequestStatus(requestId, 'approved', comment);
      }
      
      // Then forward to the selected role
      const response = await fetch(`${API_BASE_URL}/requests/${requestId}/forward`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({
          forwardedToRole: role,
          forwardingComment: comment || `Request forwarded to ${role} by ${user?.name || 'Head Director'}`,
          forwardedBy: user?.name || 'Head Director',
          forwardedAt: new Date().toISOString(),
          status: 'forwarded'
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        showTempNotification(`Request forwarded to ${role} successfully`, 'success');
        await fetchRequests();
        
        // Close modals and form view if open
        setShowForwardModal(false);
        if (showFormView) {
          setShowFormView(false);
          setSelectedRequest(null);
        }
      } else {
        console.error('Error forwarding request:', result.message);
        showTempNotification('Failed to forward request', 'error');
      }
    } catch (error) {
      console.error('Error forwarding request:', error);
      showTempNotification('Network error forwarding request', 'error');
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, showTempNotification, fetchRequests, user, showFormView, updateRequestStatus]);

  // Get request title from form data
  const getRequestTitle = useCallback((request) => {
    if (!request) return 'No Title';
    
    if (request.formData) {
      if (request.formData.documentDetails?.title) {
        return request.formData.documentDetails.title;
      }
      if (request.formData.title) {
        return request.formData.title;
      }
      if (request.formData.trainingTitle) {
        return request.formData.trainingTitle;
      }
      if (request.formData.requesterDetails?.name) {
        return `Request from ${request.formData.requesterDetails.name}`;
      }
    }
    
    return request.formName || 'No Title';
  }, []);

  // Get form icon based on form type
  const getFormIcon = useCallback((formType) => {
    const iconMap = {
      'creation': '📋',
      'approval': '✓',
      'training': '📚',
      'form-01': '📋',
      'form-02': '✓',
      'form-03': '📝',
      'form-04': '📚',
      'hr': '👥',
      'it': '💻',
      'facilities': '🏢',
      'general': '📄'
    };
    return iconMap[formType] || '📋';
  }, []);

  // Get current role (where the request is now)
  const getCurrentRole = useCallback((request) => {
    if (request.status === 'pending') return 'Pending Review';
    if (request.status === 'approved') {
      return 'Approved';
    }
    if (request.status === 'rejected') return 'Rejected';
    if (request.status === 'forwarded') {
      return `Forwarded to ${request.forwardedToRole || 'Role'}`;
    }
    return 'Unknown';
  }, []);

  // Open form view with request details
  const openFormView = (request) => {
    setSelectedRequest(request);
    setFormData(request.formData || {});
    setShowFormView(true);
    setApprovalComment('');
  };

  // Open forward modal
  const openForwardModal = (request) => {
    setSelectedRequest(request);
    setForwardData({
      forwardToRole: '',
      forwardingComment: '',
      forwardType: 'approve_and_forward'
    });
    setShowForwardModal(true);
  };

  // Handle forward data change
  const handleForwardChange = (field, value) => {
    setForwardData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Helper function to safely convert any value to string for display
  const formatValueForDisplay = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'N/A';
    }
    
    if (typeof value === 'object') {
      if (value.label !== undefined) {
        return value.label;
      }
      if (value.value !== undefined) {
        return value.value;
      }
      
      if (Array.isArray(value)) {
        return value.map(item => formatValueForDisplay(item)).join(', ');
      }
      
      try {
        const keyValuePairs = Object.entries(value)
          .map(([key, val]) => `${key}: ${formatValueForDisplay(val)}`)
          .join(', ');
        return keyValuePairs || '{}';
      } catch {
        return '[Complex Object]';
      }
    }
    
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    if (value instanceof Date || (typeof value === 'string' && !isNaN(Date.parse(value)))) {
      try {
        return new Date(value).toLocaleDateString();
      } catch {
        return String(value);
      }
    }
    
    return String(value);
  };

  // Render specific Form01 fields
  const renderForm01Fields = () => {
    if (!formData || formData.formId !== 'form-01') return null;

    return (
      <div className="form01-specific-fields">
        <h3>Document Creation Form Details</h3>
        
        <div className="form-field">
          <label>Request Type:</label>
          <div className="field-value">
            {formData.requestType === 'new' ? 'New Document' : 
             formData.requestType === 'change' ? 'Document Change' : 
             formData.requestType === 'external' ? 'External Document' : 
             formatValueForDisplay(formData.requestType)}
          </div>
        </div>

        {formData.documentDetails && (
          <div className="nested-field-group">
            <h4>Document Details</h4>
            <div className="nested-fields">
              <div className="form-field">
                <label>Document Title:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.documentDetails.title)}
                </div>
              </div>
              <div className="form-field">
                <label>Document Number:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.documentDetails.documentNumber)}
                </div>
              </div>
              <div className="form-field">
                <label>Issue Number:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.documentDetails.issueNumber)}
                </div>
              </div>
            </div>
          </div>
        )}

        {formData.processDetails && (
          <div className="nested-field-group">
            <h4>Process Details</h4>
            <div className="nested-fields">
              <div className="form-field">
                <label>Affected Process(es):</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.processDetails.affectedProcesses)}
                </div>
              </div>
              <div className="form-field">
                <label>Process Owner:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.processDetails.processOwner)}
                </div>
              </div>
            </div>
          </div>
        )}

        {formData.justification && (
          <div className="form-field">
            <label>Justification:</label>
            <div className="field-value textarea-value">
              {formatValueForDisplay(formData.justification)}
            </div>
          </div>
        )}

        {formData.enclosure && (
          <div className="form-field">
            <label>Enclosure:</label>
            <div className="field-value">
              {formatValueForDisplay(formData.enclosure)}
            </div>
          </div>
        )}

        {formData.requesterDetails && (
          <div className="nested-field-group">
            <h4>Requester Details</h4>
            <div className="nested-fields">
              <div className="form-field">
                <label>Requester Name:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.requesterDetails.name)}
                </div>
              </div>
              <div className="form-field">
                <label>Requester Signature:</label>
                <div className="field-value">
                  {formatValueForDisplay(formData.requesterDetails.signature)}
                </div>
              </div>
              <div className="form-field">
                <label>Request Date:</label>
                <div className="field-value">
                  {formatDate(formData.requesterDetails.date)}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="form-field">
          <label>Submitted At:</label>
          <div className="field-value">
            {formatDate(formData.submittedAt)}
          </div>
        </div>
      </div>
    );
  };

  // Render form field based on type
  const renderFormField = (fieldName, fieldValue) => {
    const displayName = fieldName
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/_/g, ' ')
      .trim();

    if (fieldValue === null || fieldValue === undefined || fieldValue === '') {
      return null;
    }

    if (fieldName.startsWith('_') || fieldName === 'id' || fieldName === 'timestamp') {
      return null;
    }

    const displayValue = formatValueForDisplay(fieldValue);

    if (typeof fieldValue === 'object' && !Array.isArray(fieldValue) && fieldValue !== null) {
      if (['documentDetails', 'processDetails', 'requesterDetails'].includes(fieldName)) {
        return null;
      }
      
      return (
        <div className="form-field complex-object" key={fieldName}>
          <label>{displayName}:</label>
          <div className="field-value object-table">
            <table>
              <tbody>
                {Object.entries(fieldValue).map(([key, val]) => (
                  <tr key={key}>
                    <td className="object-key">{key}:</td>
                    <td className="object-value">{formatValueForDisplay(val)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (Array.isArray(fieldValue)) {
      return (
        <div className="form-field array-field" key={fieldName}>
          <label>{displayName}:</label>
          <div className="field-value array-list">
            <ul>
              {fieldValue.map((item, index) => (
                <li key={index}>{formatValueForDisplay(item)}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    return (
      <div className="form-field" key={fieldName}>
        <label>{displayName}:</label>
        <div className="field-value">
          {displayValue}
        </div>
      </div>
    );
  };

  // Render forward modal
  const renderForwardModal = () => {
    if (!showForwardModal || !selectedRequest) return null;

    return (
      <div className="forward-modal-overlay">
        <div className="forward-modal">
          <div className="forward-modal-header">
            <h3>↪️ Forward Request</h3>
            <button 
              className="close-modal-btn"
              onClick={() => {
                setShowForwardModal(false);
                setForwardData({
                  forwardToRole: '',
                  forwardingComment: '',
                  forwardType: 'approve_and_forward'
                });
              }}
            >
              ×
            </button>
          </div>
          
          <div className="forward-modal-body">
            <div className="forward-info">
              <p><strong>Request:</strong> {getRequestTitle(selectedRequest)}</p>
              <p><strong>Requester:</strong> {selectedRequest.submitterName || 'Unknown'}</p>
              <p><strong>Current Status:</strong> {getStatusBadge(selectedRequest.status)}</p>
            </div>
            
            <div className="forward-form">
              <div className="form-field">
                <label>Forward To Role: *</label>
                <div className="roles-grid">
                  {allowedRoles.map(role => (
                    <div 
                      key={role} 
                      className={`role-option ${forwardData.forwardToRole === role ? 'selected' : ''}`}
                      onClick={() => handleForwardChange('forwardToRole', role)}
                    >
                      <div className="role-radio">
                        {forwardData.forwardToRole === role ? '✓' : '○'}
                      </div>
                      <div className="role-label">{role}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="form-field">
                <label>Forward Type:</label>
                <div className="forward-type-options">
                  <label className="forward-type-option">
                    <input
                      type="radio"
                      name="forwardType"
                      value="approve_and_forward"
                      checked={forwardData.forwardType === 'approve_and_forward'}
                      onChange={(e) => handleForwardChange('forwardType', e.target.value)}
                    />
                    <span>Approve & Forward</span>
                    <small>Approve the request first, then forward it</small>
                  </label>
                  <label className="forward-type-option">
                    <input
                      type="radio"
                      name="forwardType"
                      value="forward_only"
                      checked={forwardData.forwardType === 'forward_only'}
                      onChange={(e) => handleForwardChange('forwardType', e.target.value)}
                    />
                    <span>Forward Only</span>
                    <small>Keep current status, just forward for review</small>
                  </label>
                </div>
              </div>
              
              <div className="form-field">
                <label>Comments/Instructions:</label>
                <textarea
                  value={forwardData.forwardingComment}
                  onChange={(e) => handleForwardChange('forwardingComment', e.target.value)}
                  placeholder="Add instructions or comments for the recipient..."
                  rows="3"
                  className="forward-comment-textarea"
                />
              </div>
            </div>
          </div>
          
          <div className="forward-modal-footer">
            <button
              className="secondary-btn"
              onClick={() => {
                setShowForwardModal(false);
                setForwardData({
                  forwardToRole: '',
                  forwardingComment: '',
                  forwardType: 'approve_and_forward'
                });
              }}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="forward-save-btn"
              onClick={() => forwardRequestToRole(
                selectedRequest._id, 
                forwardData.forwardToRole, 
                forwardData.forwardingComment,
                forwardData.forwardType
              )}
              disabled={loading || !forwardData.forwardToRole}
            >
              {loading ? 'Processing...' : `Forward to ${forwardData.forwardToRole}`}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Quick Forward Component for table view
  const QuickForwardAction = ({ request }) => {
    const [showQuickOptions, setShowQuickOptions] = useState(false);
    
    const handleQuickForward = async (role) => {
      if (window.confirm(`Approve and forward this request to ${role}?`)) {
        await forwardRequestToRole(request._id, role, `Quick-forwarded to ${role} by ${user?.name || 'Head Director'}`);
        setShowQuickOptions(false);
      }
    };
    
    return (
      <div className="quick-forward-container">
        <button 
          className="btn-forward-sm"
          onClick={() => setShowQuickOptions(!showQuickOptions)}
          disabled={loading || request.status === 'forwarded'}
          title="Forward to role"
        >
          ↪️ Forward
        </button>
        
        {showQuickOptions && (
          <div className="quick-forward-dropdown">
            <div className="dropdown-header">Forward to:</div>
            {allowedRoles.map(role => (
              <button
                key={role}
                className="dropdown-item"
                onClick={() => handleQuickForward(role)}
                disabled={loading}
              >
                {role}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Render the full form view
  const renderFormView = () => {
    if (!selectedRequest || !showFormView) return null;

    const request = selectedRequest;
    const isPending = request.status === 'pending';
    const isForm01 = request.formId === 'form-01';

    return (
      <div className="form-view-overlay">
        <div className="form-view-container">
          {/* Form Header */}
          <div className="form-view-header">
            <button 
              className="back-btn"
              onClick={() => {
                setShowFormView(false);
                setSelectedRequest(null);
              }}
            >
              ← Back to Requests
            </button>
            <div className="form-header-info">
              <h1>{getRequestTitle(request)}</h1>
              <div className="form-subtitle">
                <span className="form-type-badge">
                  {getFormIcon(request.formType || request.formId)} {request.formName || 'Form'}
                </span>
                <span className="request-id">Request ID: #{request._id?.substr(-6) || 'N/A'}</span>
                {request.requesterId && (
                  <span className="requester-id">Requester ID: {request.requesterId}</span>
                )}
                <span className="form-number">{request.formNumber || ''}</span>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="form-view-content">
            {/* Request Info Summary */}
            <div className="request-summary-card">
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Status:</span>
                  <span className="summary-value">{getStatusBadge(request.status)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Priority:</span>
                  <span className="summary-value">{getPriorityBadge(request.priority)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Requester:</span>
                  <span className="summary-value">{request.submitterName || 'Unknown'}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Department:</span>
                  <span className="summary-value">{request.department || 'General'}</span>
                </div>
                {request.requesterId && (
                  <div className="summary-item">
                    <span className="summary-label">Requester ID:</span>
                    <span className="summary-value">{request.requesterId}</span>
                  </div>
                )}
                <div className="summary-item">
                  <span className="summary-label">Submitted:</span>
                  <span className="summary-value">{formatDate(request.createdAt)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Current Role:</span>
                  <span className="summary-value">{getCurrentRole(request)}</span>
                </div>
                {request.status === 'forwarded' && request.forwardedToRole && (
                  <div className="summary-item">
                    <span className="summary-label">Forwarded To:</span>
                    <span className="summary-value forwarded-to">{request.forwardedToRole}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Main Form Content */}
            <div className="form-content-card">
              <h2>Form Details - {request.formName || 'Unknown Form'}</h2>
              
              {/* Special handling for Form01 */}
              {isForm01 ? (
                renderForm01Fields()
              ) : (
                <div className="form-fields-container">
                  {formData && Object.keys(formData).length > 0 ? (
                    Object.entries(formData).map(([fieldName, fieldValue]) => 
                      renderFormField(fieldName, fieldValue)
                    )
                  ) : (
                    <div className="no-data-message">
                      <p>No form data available for this request.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Attachments Section */}
              {formData && (formData.attachments || formData.files || formData.documents) && (
                <div className="attachments-section">
                  <h3>Attachments</h3>
                  <div className="attachments-list">
                    {Array.isArray(formData.attachments) && formData.attachments.map((file, index) => (
                      <div key={index} className="attachment-item">
                        <span className="attachment-icon">📎</span>
                        <span className="attachment-name">{formatValueForDisplay(file)}</span>
                      </div>
                    ))}
                    {Array.isArray(formData.files) && formData.files.map((file, index) => (
                      <div key={index} className="attachment-item">
                        <span className="attachment-icon">📎</span>
                        <span className="attachment-name">{formatValueForDisplay(file)}</span>
                      </div>
                    ))}
                    {Array.isArray(formData.documents) && formData.documents.map((file, index) => (
                      <div key={index} className="attachment-item">
                        <span className="attachment-icon">📎</span>
                        <span className="attachment-name">{formatValueForDisplay(file)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* History / Timeline Section */}
              <div className="timeline-section">
                <h3>History / Timeline</h3>
                <div className="timeline">
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <strong>Request Submitted</strong>
                      <p>{formatDate(request.createdAt)} by {request.submitterName || 'Unknown'}</p>
                      {request.requesterId && (
                        <p className="timeline-comment">Requester ID: {request.requesterId}</p>
                      )}
                    </div>
                  </div>
                  
                  {request.reviewedAt && (
                    <div className="timeline-item">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <strong>Reviewed</strong>
                        <p>{formatDate(request.reviewedAt)} by {request.reviewedBy || 'Head Director'}</p>
                        {request.approvalComment && (
                          <p className="timeline-comment">Comment: {request.approvalComment}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {request.forwardedAt && (
                    <div className="timeline-item">
                      <div className="timeline-dot forwarded-dot"></div>
                      <div className="timeline-content">
                        <strong>Request Forwarded</strong>
                        <p>{formatDate(request.forwardedAt)} to {request.forwardedToRole || 'Role'}</p>
                        <p className="timeline-comment">By: {request.forwardedBy || 'Head Director'}</p>
                        {request.forwardingComment && (
                          <p className="timeline-comment">Note: {request.forwardingComment}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Comments Section */}
              {(request.approvalComment || request.forwardingComment) && (
                <div className="comments-section">
                  <h3>Comments</h3>
                  {request.approvalComment && (
                    <div className="comment-card">
                      <div className="comment-header">
                        <strong>{request.reviewedBy || 'Head Director'}</strong>
                        <span>{formatDate(request.reviewedAt)}</span>
                        <span className="comment-type">Review Comment</span>
                      </div>
                      <div className="comment-body">
                        {request.approvalComment}
                      </div>
                    </div>
                  )}
                  {request.forwardingComment && (
                    <div className="comment-card">
                      <div className="comment-header">
                        <strong>{request.forwardedBy || 'Head Director'}</strong>
                        <span>{formatDate(request.forwardedAt)}</span>
                        <span className="comment-type">Forwarding Note</span>
                      </div>
                      <div className="comment-body">
                        {request.forwardingComment}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Action Panel (only for pending and approved requests that can be forwarded) */}
              {(isPending || request.status === 'approved') && (
                <div className="action-panel">
                  <h3>Review & Decision</h3>
                  
                  <div className="reviewer-info">
                    <div className="reviewer-item">
                      <span className="reviewer-label">Reviewer:</span>
                      <span className="reviewer-value">{user?.name || 'Head Director'}</span>
                    </div>
                    <div className="reviewer-item">
                      <span className="reviewer-label">Review Date:</span>
                      <span className="reviewer-value">{new Date().toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="comment-section">
                    <label htmlFor="approval-comment">Comments:</label>
                    <textarea
                      id="approval-comment"
                      placeholder="Enter your comments for approval, rejection, or forwarding..."
                      value={approvalComment}
                      onChange={(e) => setApprovalComment(e.target.value)}
                      rows="3"
                      className="comment-textarea"
                    />
                  </div>
                  
                  <div className="decision-actions">
                    <button 
                      className="reject-btn"
                      onClick={() => updateRequestStatus(request._id, 'rejected', approvalComment)}
                      disabled={loading}
                    >
                      ❌ Reject Request
                    </button>
                    
                    <div className="forward-action-group">
                      <h4>↪️ Forward Options</h4>
                      <div className="forward-buttons-grid">
                        {allowedRoles.map(role => (
                          <button
                            key={role}
                            className="forward-role-btn"
                            onClick={() => forwardRequestToRole(
                              request._id, 
                              role, 
                              approvalComment || `Forwarded to ${role} by Head Director`
                            )}
                            disabled={loading}
                            title={`Approve and forward to ${role}`}
                          >
                            <span className="forward-icon">↪️</span>
                            <span className="forward-role-name">{role}</span>
                          </button>
                        ))}
                      </div>
                      <button 
                        className="forward-custom-btn"
                        onClick={() => openForwardModal(request)}
                        disabled={loading}
                      >
                        ⚙️ Custom Forward Options
                      </button>
                    </div>
                    
                    <button 
                      className="approve-btn"
                      onClick={() => updateRequestStatus(request._id, 'approved', approvalComment)}
                      disabled={loading}
                    >
                      ✅ Approve Only
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Footer */}
          <div className="form-view-footer">
            <div className="footer-actions">
              <button 
                className="secondary-btn"
                onClick={() => {
                  setShowFormView(false);
                  setSelectedRequest(null);
                }}
              >
                Close
              </button>
              
              {!isPending && request.status !== 'forwarded' && (
                <div className="decision-status">
                  <span className="decision-label">Decision:</span>
                  {getStatusBadge(request.status)}
                </div>
              )}
              
              {request.status === 'forwarded' && (
                <div className="forwarded-status">
                  <span className="forwarded-label">Forwarded to:</span>
                  <span className="forwarded-value">{request.forwardedToRole || 'Role'}</span>
                  <span className="forwarded-date">{formatDate(request.forwardedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Filter and sort requests
  const sortedRequests = useMemo(() => {
    if (!requests || !Array.isArray(requests)) {
      return [];
    }

    const searchLower = (filters.searchTerm || '').toLowerCase();
    
    const filteredRequests = requests.filter(request => {
      if (!request) return false;
      
      const matchesTab = 
        activeTab === 'pending' ? request.status === 'pending' :
        activeTab === 'approved' ? request.status === 'approved' :
        activeTab === 'rejected' ? request.status === 'rejected' :
        activeTab === 'forwarded' ? request.status === 'forwarded' :
        activeTab === 'all-requests' ? true :
        activeTab === 'dashboard' ? true :
        activeTab === 'notifications' ? true : true;
      
      const requestCategory = request.formType || request.formId || '';
      const matchesCategory = filters.category === 'all' || 
                            requestCategory.toLowerCase().includes(filters.category.toLowerCase());
      
      const matchesPriority = filters.priority === 'all' || 
                            (request.priority && request.priority === filters.priority);
      
      const matchesStatus = filters.status === 'all' || 
                           (request.status && request.status === filters.status);
      
      const requestTitle = getRequestTitle(request);
      const matchesSearch = 
        (requestTitle || '').toLowerCase().includes(searchLower) ||
        (request.submitterName || '').toLowerCase().includes(searchLower) ||
        (request.department || '').toLowerCase().includes(searchLower) ||
        (request.formName || '').toLowerCase().includes(searchLower) ||
        (request.formId || '').toLowerCase().includes(searchLower) ||
        (request.requesterId || '').toLowerCase().includes(searchLower);

      return matchesTab && matchesCategory && matchesPriority && matchesStatus && matchesSearch;
    });

    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    
    return [...filteredRequests].sort((a, b) => {
      const aPriority = priorityOrder[a.priority] || 2;
      const bPriority = priorityOrder[b.priority] || 2;
      
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      
      const aDate = new Date(a.createdAt || a.submittedAt || 0);
      const bDate = new Date(b.createdAt || b.submittedAt || 0);
      return bDate - aDate;
    });
  }, [requests, activeTab, filters, getRequestTitle]);

  // Dashboard metrics
  const metrics = useMemo(() => calculateMetrics(requests), [requests, calculateMetrics]);

  // Notifications data
  const notifications = useMemo(() => {
    return sortedRequests.filter(req => req.status === 'pending').map(req => ({
      id: req._id,
      type: 'new_request',
      title: `New ${req.formName || 'Request'} from ${req.submitterName}`,
      message: `${getRequestTitle(req)} requires your attention`,
      time: req.createdAt,
      requestId: req._id
    }));
  }, [sortedRequests, getRequestTitle]);

  // Render content based on active tab
  const renderContent = () => {
    if (showFormView) {
      return null;
    }

    switch(activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-content">
            <h2>📊 Head Director Dashboard</h2>
            <p className="dashboard-subtitle">Overview and awareness - No actions here</p>
            
            <div className="stats-grid">
              <div className="insa-card stat-card">
                <h3>Total Requests</h3>
                <p className="stat-number">{metrics.total}</p>
              </div>
              <div className="insa-card stat-card">
                <h3>Pending Requests</h3>
                <p className="stat-number">{metrics.pending}</p>
                <div className="stat-detail">
                  {metrics.urgent > 0 && <span className="urgent-count">{metrics.urgent} urgent</span>}
                </div>
              </div>
              <div className="insa-card stat-card">
                <h3>Approved Today</h3>
                <p className="stat-number">{metrics.approvedToday}</p>
                <div className="stat-subtext">{metrics.approvedWeek} this week</div>
              </div>
              <div className="insa-card stat-card">
                <h3>Rejected Today</h3>
                <p className="stat-number">{metrics.rejectedToday}</p>
                <div className="stat-subtext">{metrics.rejectedWeek} this week</div>
              </div>
              <div className="insa-card stat-card">
                <h3>Forwarded</h3>
                <p className="stat-number">{metrics.forwarded}</p>
                <div className="stat-subtext">Requests sent to other roles</div>
              </div>
            </div>
            
            {/* Aging Section */}
            <div className="insa-card">
              <h3>Requests Waiting Longest</h3>
              {metrics.agingRequests > 0 ? (
                <div className="aging-section">
                  <div className="aging-stats">
                    <div className="aging-stat">
                      <span className="aging-count">{metrics.agingRequests}</span>
                      <span className="aging-label">Requests pending 3 days</span>
                    </div>
                  </div>
                  {metrics.longestWaiting && (
                    <div className="oldest-request">
                      <h4>Oldest Pending Request:</h4>
                      <div className="oldest-details">
                        <span className="oldest-title">{getRequestTitle(metrics.longestWaiting)}</span>
                        <span className="oldest-age">
                          Waiting for {calculateDaysAgo(metrics.longestWaiting.createdAt)} days
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p>No aging requests found</p>
              )}
            </div>
          </div>
        );
      
      case 'notifications':
        return (
          <div className="dashboard-content">
            <h2>🔔 Notifications</h2>
            <p className="dashboard-subtitle">Action triggers for Head Director</p>
            
            <div className="insa-card">
              {notifications.length > 0 ? (
                <div className="notifications-list">
                  {notifications.map(notification => (
                    <div key={notification.id} className="notification-item">
                      <div className="notification-icon">
                        {notification.type === 'new_request' ? '📥' : '🔔'}
                      </div>
                      <div className="notification-content">
                        <div className="notification-title">{notification.title}</div>
                        <div className="notification-message">{notification.message}</div>
                        <div className="notification-time">{formatDate(notification.time)}</div>
                      </div>
                      <div className="notification-actions">
                        <button 
                          className="btn-view-sm"
                          onClick={() => {
                            const request = requests.find(r => r._id === notification.requestId);
                            if (request) openFormView(request);
                          }}
                        >
                          View
                        </button>
                        <QuickForwardAction 
                          request={requests.find(r => r._id === notification.requestId)} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No new notifications</h3>
                  <p>You're all caught up!</p>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'pending':
        return (
          <div className="dashboard-content">
            <h2>⏳ Pending Requests</h2>
            <p className="dashboard-subtitle">Main working page - Review and make decisions</p>
            
            {showNotification && (
              <div className={`notification-banner ${notificationMessage.type || 'info'}`}>
                <div className="notification-content">
                  <span className="notification-text">{notificationMessage.text}</span>
                  <button 
                    className="notification-close"
                    onClick={() => setShowNotification(false)}
                  >
                    ×
                  </button>
                </div>
              </div>
            )}
            
            <div className="insa-card">
              <div className="filters-section">
                <input
                  type="text"
                  placeholder="Search by title, requester, department, or requester ID..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="search-input"
                  style={{ marginBottom: '15px', width: '100%' }}
                />
                
                <div className="filter-row">
                  <select 
                    value={filters.category}
                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Categories</option>
                    <option value="creation">Document Creation</option>
                    <option value="approval">Approval Requests</option>
                    <option value="training">Training</option>
                    <option value="hr">HR Forms</option>
                    <option value="it">IT Requests</option>
                  </select>
                  
                  <select 
                    value={filters.priority}
                    onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  
                  <button 
                    onClick={fetchRequests}
                    className="insa-btn primary refresh-btn"
                    disabled={loading}
                  >
                    {loading ? '🔄 Refreshing...' : '↻ Refresh'}
                  </button>
                </div>
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading requests...</p>
                </div>
              ) : sortedRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No pending requests found</h3>
                  <p>Try adjusting your filters</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form</th>
                        <th>Title</th>
                        <th>Requester</th>
                        <th>Requester ID</th>
                        <th>Date</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRequests.map(request => (
                        <tr key={request._id}>
                          <td>#{request._id?.substr(-6) || 'N/A'}</td>
                          <td>
                            <div className="form-info">
                              <span className="form-icon-small">{getFormIcon(request.formType || request.formId)}</span>
                              <span>{request.formName || 'Unknown Form'}</span>
                            </div>
                          </td>
                          <td>{getRequestTitle(request)}</td>
                          <td>
                            <div className="requester-info">
                              <strong>{request.submitterName || 'Unknown'}</strong>
                              <div className="requester-dept">{request.department || 'General'}</div>
                            </div>
                          </td>
                          <td>{request.requesterId || 'N/A'}</td>
                          <td>{formatDate(request.createdAt, false)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-view"
                                onClick={() => openFormView(request)}
                              >
                                View
                              </button>
                              <button 
                                className="btn-approve-sm"
                                onClick={() => updateRequestStatus(request._id, 'approved', '')}
                                disabled={loading}
                              >
                                Approve
                              </button>
                              <button 
                                className="btn-reject-sm"
                                onClick={() => {
                                  const comment = prompt('Enter rejection reason:');
                                  if (comment !== null) {
                                    updateRequestStatus(request._id, 'rejected', comment);
                                  }
                                }}
                                disabled={loading}
                              >
                                Reject
                              </button>
                              <QuickForwardAction request={request} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'approved':
        return (
          <div className="dashboard-content">
            <h2>✅ Approved Requests</h2>
            <p className="dashboard-subtitle">Record + follow-up - Read only</p>
            
            <div className="insa-card">
              <div className="filters-section">
                <input
                  type="text"
                  placeholder="Search approved requests..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="search-input"
                  style={{ marginBottom: '15px', width: '100%' }}
                />
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading approved requests...</p>
                </div>
              ) : sortedRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">✅</div>
                  <h3>No approved requests found</h3>
                  <p>Approved requests will appear here</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form</th>
                        <th>Title</th>
                        <th>Requester</th>
                        <th>Requester ID</th>
                        <th>Approved Date</th>
                        <th>Approved By</th>
                        <th>Current Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRequests.map(request => (
                        <tr key={request._id}>
                          <td>#{request._id?.substr(-6) || 'N/A'}</td>
                          <td>
                            <div className="form-info">
                              <span className="form-icon-small">{getFormIcon(request.formType || request.formId)}</span>
                              <span>{request.formName || 'Unknown Form'}</span>
                            </div>
                          </td>
                          <td>{getRequestTitle(request)}</td>
                          <td>
                            <div className="requester-info">
                              <strong>{request.submitterName || 'Unknown'}</strong>
                              <div className="requester-dept">{request.department || 'General'}</div>
                            </div>
                          </td>
                          <td>{request.requesterId || 'N/A'}</td>
                          <td>{formatDate(request.reviewedAt || request.updatedAt)}</td>
                          <td>{request.reviewedBy || 'Head Director'}</td>
                          <td>{getCurrentRole(request)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-view"
                                onClick={() => openFormView(request)}
                              >
                                View Details
                              </button>
                              {request.status === 'approved' && (
                                <QuickForwardAction request={request} />
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'rejected':
        return (
          <div className="dashboard-content">
            <h2>❌ Rejected Requests</h2>
            <p className="dashboard-subtitle">Transparency and audit - Read only</p>
            
            <div className="insa-card">
              <div className="filters-section">
                <input
                  type="text"
                  placeholder="Search rejected requests..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="search-input"
                  style={{ marginBottom: '15px', width: '100%' }}
                />
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading rejected requests...</p>
                </div>
              ) : sortedRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">❌</div>
                  <h3>No rejected requests found</h3>
                  <p>Rejected requests will appear here</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form</th>
                        <th>Title</th>
                        <th>Requester</th>
                        <th>Requester ID</th>
                        <th>Rejected Date</th>
                        <th>Rejected By</th>
                        <th>Reason</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRequests.map(request => (
                        <tr key={request._id}>
                          <td>#{request._id?.substr(-6) || 'N/A'}</td>
                          <td>
                            <div className="form-info">
                              <span className="form-icon-small">{getFormIcon(request.formType || request.formId)}</span>
                              <span>{request.formName || 'Unknown Form'}</span>
                            </div>
                          </td>
                          <td>{getRequestTitle(request)}</td>
                          <td>
                            <div className="requester-info">
                              <strong>{request.submitterName || 'Unknown'}</strong>
                              <div className="requester-dept">{request.department || 'General'}</div>
                            </div>
                          </td>
                          <td>{request.requesterId || 'N/A'}</td>
                          <td>{formatDate(request.reviewedAt || request.updatedAt)}</td>
                          <td>{request.reviewedBy || 'Head Director'}</td>
                          <td className="rejection-reason">
                            {request.approvalComment || 'No reason provided'}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-view"
                                onClick={() => openFormView(request)}
                              >
                                View Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'forwarded':
        return (
          <div className="dashboard-content">
            <h2>↪️ Forwarded Requests</h2>
            <p className="dashboard-subtitle">Requests sent to other roles for review</p>
            
            <div className="insa-card">
              <div className="filters-section">
                <input
                  type="text"
                  placeholder="Search forwarded requests..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="search-input"
                  style={{ marginBottom: '15px', width: '100%' }}
                />
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading forwarded requests...</p>
                </div>
              ) : sortedRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">↪️</div>
                  <h3>No forwarded requests found</h3>
                  <p>Forwarded requests will appear here</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form</th>
                        <th>Title</th>
                        <th>Requester</th>
                        <th>Forwarded To</th>
                        <th>Forwarded Date</th>
                        <th>Forwarded By</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRequests.map(request => (
                        <tr key={request._id}>
                          <td>#{request._id?.substr(-6) || 'N/A'}</td>
                          <td>
                            <div className="form-info">
                              <span className="form-icon-small">{getFormIcon(request.formType || request.formId)}</span>
                              <span>{request.formName || 'Unknown Form'}</span>
                            </div>
                          </td>
                          <td>{getRequestTitle(request)}</td>
                          <td>
                            <div className="requester-info">
                              <strong>{request.submitterName || 'Unknown'}</strong>
                              <div className="requester-dept">{request.department || 'General'}</div>
                            </div>
                          </td>
                          <td>
                            <div className="forwarded-to-info">
                              <strong>{request.forwardedToRole || 'Unknown Role'}</strong>
                              {request.forwardingComment && (
                                <div className="forwarding-comment-preview">
                                  {request.forwardingComment.substring(0, 50)}...
                                </div>
                              )}
                            </div>
                          </td>
                          <td>{formatDate(request.forwardedAt)}</td>
                          <td>{request.forwardedBy || 'Head Director'}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-view"
                                onClick={() => openFormView(request)}
                              >
                                View Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      case 'all-requests':
        return (
          <div className="dashboard-content">
            <h2>📄 All Requests</h2>
            <p className="dashboard-subtitle">Search, filter, and audit all requests</p>
            
            <div className="insa-card">
              <div className="filters-section">
                <input
                  type="text"
                  placeholder="Search all requests..."
                  value={filters.searchTerm}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="search-input"
                  style={{ marginBottom: '15px', width: '100%' }}
                />
                
                <div className="filter-row">
                  <select 
                    value={filters.category}
                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Categories</option>
                    <option value="creation">Document Creation</option>
                    <option value="approval">Approval Requests</option>
                    <option value="training">Training</option>
                    <option value="hr">HR Forms</option>
                    <option value="it">IT Requests</option>
                  </select>
                  
                  <select 
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="forwarded">Forwarded</option>
                  </select>
                  
                  <select 
                    value={filters.priority}
                    onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                    className="filter-select"
                  >
                    <option value="all">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                  
                  <button 
                    onClick={fetchRequests}
                    className="insa-btn primary refresh-btn"
                    disabled={loading}
                  >
                    {loading ? '🔄 Refreshing...' : '↻ Refresh'}
                  </button>
                </div>
              </div>
              
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading requests...</p>
                </div>
              ) : sortedRequests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <h3>No requests found</h3>
                  <p>Try adjusting your filters</p>
                </div>
              ) : (
                <div className="requests-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Form</th>
                        <th>Title</th>
                        <th>Requester</th>
                        <th>Requester ID</th>
                        <th>Date</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRequests.map(request => (
                        <tr key={request._id}>
                          <td>#{request._id?.substr(-6) || 'N/A'}</td>
                          <td>
                            <div className="form-info">
                              <span className="form-icon-small">{getFormIcon(request.formType || request.formId)}</span>
                              <span>{request.formName || 'Unknown Form'}</span>
                            </div>
                          </td>
                          <td>{getRequestTitle(request)}</td>
                          <td>
                            <div className="requester-info">
                              <strong>{request.submitterName || 'Unknown'}</strong>
                              <div className="requester-dept">{request.department || 'General'}</div>
                            </div>
                          </td>
                          <td>{request.requesterId || 'N/A'}</td>
                          <td>{formatDate(request.createdAt, false)}</td>
                          <td>{getPriorityBadge(request.priority)}</td>
                          <td>{getStatusBadge(request.status)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                className="btn-view"
                                onClick={() => openFormView(request)}
                              >
                                View Details
                              </button>
                              {request.status === 'pending' || request.status === 'approved' ? (
                                <QuickForwardAction request={request} />
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );
      
      default:
        return (
          <div className="dashboard-content">
            <h2>Welcome to Head Director Portal</h2>
            <div className="insa-card">
              <p>Select an option from the sidebar to get started.</p>
              <div className="quick-stats">
                <div className="quick-stat">
                  <div className="stat-number">{metrics.pending}</div>
                  <div className="stat-label">Pending Requests</div>
                </div>
                <div className="quick-stat">
                  <div className="stat-number">{metrics.approvedToday}</div>
                  <div className="stat-label">Approved Today</div>
                </div>
                <div className="quick-stat">
                  <div className="stat-number">{metrics.forwarded}</div>
                  <div className="stat-label">Forwarded</div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="approver-dashboard">
      {renderForwardModal()}
      {renderFormView()}
      {renderContent()}
    </div>
  );
};

export default ApproverDashboard;