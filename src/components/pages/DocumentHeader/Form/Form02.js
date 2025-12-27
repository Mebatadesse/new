import React, { useState, useEffect } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form2.css'; 

const Form02 = ({ onBack, user }) => {
  const [formState, setFormState] = useState({
    assignmentDate: '',
    documentRows: [
      { title: '', number: '' }, 
      { title: '', number: '' }, 
      { title: '', number: '' }
    ],
    requesterName: user?.name || '',
    requesterSignature: '',
    requesterDate: new Date().toISOString().split('T')[0]
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ success: null, message: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [backendStatus, setBackendStatus] = useState(null);

  // Load draft on component mount if exists
  useEffect(() => {
    const savedDraft = localStorage.getItem('form02_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormState(draft);
      } catch (e) {
        console.error('Error loading draft:', e);
      }
    }
    
    // Check backend connection on mount
    testBackendConnection();
  }, []);

  // Handle input changes for document rows
  const handleRowChange = (index, field, value) => {
    const updatedRows = [...formState.documentRows];
    updatedRows[index][field] = value;
    setFormState({ ...formState, documentRows: updatedRows });
    
    // Validate the row
    validateRow(index, field, value);
  };

  // Handle input changes for regular fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
    validateField(name, value);
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, formState[name]);
  };

  const validateField = (fieldName, value) => {
    let fieldErrors = [];

    switch (fieldName) {
      case 'assignmentDate':
        if (!value.trim()) {
          fieldErrors.push('Assignment date is required');
        } else {
          // Validate date format (dd/mm/yyyy)
          const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
          if (!dateRegex.test(value)) {
            fieldErrors.push('Date must be in format DD/MM/YYYY');
          }
        }
        break;

      case 'requesterName':
        if (!value.trim()) {
          fieldErrors.push('Requester name is required');
        } else if (value.length < 2) {
          fieldErrors.push('Name must be at least 2 characters');
        }
        break;

      case 'requesterDate':
        if (!value) {
          fieldErrors.push('Date is required');
        } else {
          const selectedDate = new Date(value);
          const today = new Date();
          if (selectedDate > today) {
            fieldErrors.push('Date cannot be in the future');
          }
        }
        break;

      default:
        break;
    }

    if (fieldErrors.length > 0) {
      setErrors(prev => ({ ...prev, [fieldName]: fieldErrors }));
    } else {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const validateRow = (index, field, value) => {
    const row = formState.documentRows[index];
    
    // Only validate if at least one field in the row has content
    if (row.title.trim() || row.number.trim()) {
      const rowKey = `document_${index}`;
      let fieldErrors = [];

      if (field === 'title' && !value.trim() && row.number.trim()) {
        fieldErrors.push('Document title is required when number is provided');
      }

      if (field === 'number' && !value.trim() && row.title.trim()) {
        fieldErrors.push('Document number is required when title is provided');
      }

      if (fieldErrors.length > 0) {
        setErrors(prev => ({ ...prev, [`${rowKey}_${field}`]: fieldErrors }));
      } else {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[`${rowKey}_${field}`];
          return newErrors;
        });
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Check assignment date
    if (!formState.assignmentDate.trim()) {
      newErrors.assignmentDate = ['Assignment date is required'];
    } else {
      const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
      if (!dateRegex.test(formState.assignmentDate)) {
        newErrors.assignmentDate = ['Date must be in format DD/MM/YYYY'];
      }
    }
    
    // Check requester name
    if (!formState.requesterName.trim()) {
      newErrors.requesterName = ['Requester name is required'];
    } else if (formState.requesterName.length < 2) {
      newErrors.requesterName = ['Name must be at least 2 characters'];
    }
    
    // Check date
    if (!formState.requesterDate) {
      newErrors.requesterDate = ['Date is required'];
    }
    
    // Validate document rows
    let hasValidDocument = false;
    formState.documentRows.forEach((row, index) => {
      if (row.title.trim() && row.number.trim()) {
        hasValidDocument = true;
      } else if (row.title.trim() && !row.number.trim()) {
        newErrors[`document_${index}_number`] = ['Document number is required when title is provided'];
      } else if (!row.title.trim() && row.number.trim()) {
        newErrors[`document_${index}_title`] = ['Document title is required when number is provided'];
      }
    });
    
    if (!hasValidDocument) {
      newErrors.documents = ['At least one document with both title and number is required'];
    }
    
    setErrors(newErrors);
    setTouched(prev => ({
      ...prev,
      assignmentDate: true,
      requesterName: true,
      requesterDate: true
    }));
    
    return Object.keys(newErrors).length === 0;
  };

  const hasError = (fieldName) => {
    return touched[fieldName] && errors[fieldName];
  };

  const hasRowError = (index, field) => {
    return errors[`document_${index}_${field}`];
  };

  const getErrorMessage = (fieldName) => {
    return errors[fieldName] ? errors[fieldName][0] : '';
  };

  const getRowErrorMessage = (index, field) => {
    return errors[`document_${index}_${field}`] ? errors[`document_${index}_${field}`][0] : '';
  };

  const testBackendConnection = async () => {
    try {
      console.log('Testing backend connection...');
      const response = await fetch('http://localhost:5001/api/health');
      const result = await response.json();
      console.log('Backend health check result:', result);
      
      const status = {
        connected: true,
        mongodb: result.mongodb?.connected || false,
        message: `Backend: ${result.status}, MongoDB: ${result.mongodb?.connected ? 'Connected ✅' : 'Not Connected ❌'}`
      };
      
      setBackendStatus(status);
      return status.mongodb;
      
    } catch (error) {
      console.error('Backend connection test failed:', error);
      const status = {
        connected: false,
        mongodb: false,
        message: `Cannot connect to backend: ${error.message}`
      };
      setBackendStatus(status);
      return false;
    }
  };

  const handleSubmit = async () => {
    console.log('=== FORM 02 SUBMISSION STARTED ===');
    console.log('User:', user);
    
    // Test backend connection first
    const backendTest = await testBackendConnection();
    
    if (!backendTest && backendStatus) {
      if (!backendStatus.connected) {
        const continueAnyway = window.confirm(
          '⚠️ WARNING: Cannot connect to backend server!\n\n' +
          `Error: ${backendStatus.message}\n\n` +
          'Would you like to try anyway? The form will attempt to submit but may fail.'
        );
        if (!continueAnyway) {
          return;
        }
      } else if (!backendStatus.mongodb) {
        const continueAnyway = window.confirm(
          '⚠️ WARNING: MongoDB is not connected!\n\n' +
          'Data will be saved to in-memory storage only and will be lost when server restarts.\n\n' +
          'Continue with submission?'
        );
        if (!continueAnyway) {
          return;
        }
      }
    }

    // Form validation
    if (!validateForm()) {
      console.log('Form validation failed:', errors);
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.querySelector(`[name="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus({ success: null, message: '' });

    try {
      // Prepare form data
      const formData = {
        assignmentDate: formState.assignmentDate,
        documents: formState.documentRows
          .filter(row => row.title.trim() && row.number.trim())
          .map((row, index) => ({
            title: row.title,
            number: row.number,
            rowNumber: index + 1
          })),
        requesterDetails: {
          name: formState.requesterName,
          signature: formState.requesterSignature,
          date: formState.requesterDate
        },
        submittedAt: new Date().toISOString()
      };

      // Prepare backend payload
      const requestPayload = {
        formId: 'form-02',
        formType: 'approval',
        formName: 'Document Approval Request Form',
        formNumber: 'OF/DG/002',
        formData: formData,
        submittedBy: user?.employeeId || user?.id || 'anonymous',
        submitterName: formState.requesterName || user?.name || 'Unknown',
        submitterEmail: user?.email || '',
        department: user?.department || 'General Department',
        status: 'pending',
        priority: 'medium'
      };

      console.log('Sending payload to backend:', requestPayload);

      // Send to backend
      const response = await fetch('http://localhost:5001/api/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
        timeout: 10000
      });

      console.log('Response status:', response.status);

      let result;
      try {
        const text = await response.text();
        console.log('Response text:', text);
        result = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('Error parsing response:', parseError);
        throw new Error(`Invalid JSON response from server. Status: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(result.message || `Server error: ${response.status}`);
      }

      if (result.success) {
        console.log('Submission successful:', result);
        setSubmitStatus({
          success: true,
          message: `✅ ${result.message}`
        });

        // Clear draft
        localStorage.removeItem('form02_draft');

        // Show success with details
        const successMessage = `✅ Form submitted successfully!\n\n` +
          `Form: ${result.data?.formName || 'Document Approval Form'}\n` +
          `Submission ID: ${result.data?._id?.substring(0, 12) || 'N/A'}\n` +
          `Number of documents: ${formData.documents.length}\n` +
          `Saved to: ${result.storage || 'Unknown storage'}\n` +
          `Status: ${result.data?.status || 'pending'}`;

        alert(successMessage);

        // Navigate back after 2 seconds
        setTimeout(() => {
          onBack();
        }, 2000);
      } else {
        throw new Error(result.message || 'Submission failed');
      }

    } catch (error) {
      console.error('Submission error details:', error);
      
      let errorMessage = `❌ Error submitting form:\n${error.message}\n\n`;
      
      if (error.message.includes('Failed to fetch')) {
        errorMessage += 'Possible issues:\n';
        errorMessage += '• Backend server is not running\n';
        errorMessage += '• Network connectivity issue\n';
        errorMessage += '• CORS policy blocking the request\n';
        errorMessage += '\nPlease ensure backend is running: node server.js\n';
        errorMessage += 'Backend URL: http://localhost:5001';
      } else if (error.message.includes('timeout')) {
        errorMessage += 'The request timed out. Server might be busy or unresponsive.';
      }
      
      setSubmitStatus({
        success: false,
        message: error.message
      });
      
      alert(errorMessage);
      
      // Emergency save to localStorage
      try {
        const emergencySave = {
          ...formState,
          emergency: true,
          savedAt: new Date().toISOString(),
          error: error.message
        };
        localStorage.setItem('form02_emergency_save', JSON.stringify(emergencySave));
        console.log('Emergency save created in localStorage');
      } catch (saveError) {
        console.error('Emergency save failed:', saveError);
      }
      
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveAsDraft = () => {
    const draftData = {
      ...formState,
      lastSaved: new Date().toISOString(),
      isDraft: true
    };

    localStorage.setItem('form02_draft', JSON.stringify(draftData));
    setSubmitStatus({
      success: true,
      message: '✅ Draft saved successfully!'
    });
    
    // Auto-clear message after 3 seconds
    setTimeout(() => {
      setSubmitStatus({ success: null, message: '' });
    }, 3000);
  };

  const loadDraft = () => {
    const savedDraft = localStorage.getItem('form02_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormState(draft);
        setErrors({});
        setSubmitStatus({
          success: true,
          message: '✅ Draft loaded successfully!'
        });
        
        // Auto-clear message after 3 seconds
        setTimeout(() => {
          setSubmitStatus({ success: null, message: '' });
        }, 3000);
      } catch (e) {
        setSubmitStatus({
          success: false,
          message: '❌ Error loading draft'
        });
      }
    } else {
      setSubmitStatus({
        success: false,
        message: '❌ No draft found'
      });
    }
  };

  const clearForm = () => {
    if (window.confirm('Are you sure you want to clear all form data?')) {
      setFormState({
        assignmentDate: '',
        documentRows: [
          { title: '', number: '' }, 
          { title: '', number: '' }, 
          { title: '', number: '' }
        ],
        requesterName: user?.name || '',
        requesterSignature: '',
        requesterDate: new Date().toISOString().split('T')[0]
      });
      setErrors({});
      setTouched({});
      setSubmitStatus({ success: null, message: '' });
    }
  };

  const checkEmergencySaves = () => {
    const emergencySave = localStorage.getItem('form02_emergency_save');
    if (emergencySave) {
      const save = JSON.parse(emergencySave);
      const confirmResend = window.confirm(
        '⚠️ Emergency save found!\n\n' +
        `Saved on: ${new Date(save.savedAt).toLocaleString()}\n` +
        `Error: ${save.error}\n\n` +
        'Would you like to try resubmitting?'
      );
      
      if (confirmResend) {
        setFormState(save);
        alert('Form data loaded from emergency save. Please review and submit again.');
      }
    }
  };

  // Add a new document row
  const addRow = () => {
    if (formState.documentRows.length < 10) {
      setFormState(prev => ({
        ...prev,
        documentRows: [...prev.documentRows, { title: '', number: '' }]
      }));
    }
  };

  // Remove a document row
  const removeRow = (index) => {
    if (formState.documentRows.length > 1) {
      const updatedRows = formState.documentRows.filter((_, i) => i !== index);
      setFormState({ ...formState, documentRows: updatedRows });
      
      // Clean up errors for removed row
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`document_${index}_title`];
        delete newErrors[`document_${index}_number`];
        return newErrors;
      });
    }
  };

  return (
    <div className="f02-wrapper">
      {/* Header */}
      <DocumentHeader 
        docTitle="DOCUMENT APPROVAL REQUEST FORM" 
        docNo="OF/DG/002" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      {/* Status message */}
      {submitStatus.message && (
        <div className={`f02-status-message ${submitStatus.success ? 'success' : 'error'}`}>
          {submitStatus.message}
        </div>
      )}

      {/* Validation summary */}
      {Object.keys(errors).length > 0 && (
        <div className="f02-validation-summary">
          <strong>Please fix the following errors:</strong>
          <ul>
            {Object.entries(errors).map(([field, errorList]) => (
              errorList.map((error, index) => (
                <li key={`${field}-${index}`}>{error}</li>
              ))
            ))}
          </ul>
        </div>
      )}

      {/* Connection status */}
      <div className="f02-connection-status">
        <div className="f02-debug-info">
          <small>
            <strong>User:</strong> {user?.name || 'Not logged in'} |
            <strong>ID:</strong> {user?.employeeId || user?.id || 'N/A'} |
            <strong>Dept:</strong> {user?.department || 'N/A'}
          </small>
        </div>
        {backendStatus && (
          <div className={`f02-backend-status ${backendStatus.connected ? 'connected' : 'disconnected'}`}>
            <small>
              <strong>Backend:</strong> {backendStatus.connected ? '✅ Connected' : '❌ Disconnected'} |
              <strong>MongoDB:</strong> {backendStatus.mongodb ? '✅ Connected' : '❌ Disconnected'} |
              <button 
                onClick={testBackendConnection}
                className="f02-refresh-btn"
                title="Refresh connection status"
              >
                🔄
              </button>
              <button 
                onClick={checkEmergencySaves}
                className="f02-emergency-btn"
                title="Check for emergency saves"
              >
                ⚠️
              </button>
            </small>
          </div>
        )}
      </div>

      {/* Form Body */}
      <div className="f02-ghost-body">
        <div className="f02-section-header">
          PART 1: TO BE COMPLETED BY THE REQUESTER
        </div>

        <div className="f02-intro-text">
          In accordance with the previous assignment dated 
          <input 
            type="text" 
            name="assignmentDate"
            className={`f02-inline-line-input ${hasError('assignmentDate') ? 'error' : ''}`}
            placeholder="e.g., 15/01/2024" 
            value={formState.assignmentDate}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isSubmitting}
          />, 
          I am submitting the following documents for your approval.
          {hasError('assignmentDate') && (
            <span className="f02-field-error">{getErrorMessage('assignmentDate')}</span>
          )}
        </div>

        {/* Document Table */}
        <div className="f02-table-container">
          <table className="f02-table">
            <thead>
              <tr>
                <th style={{ width: '65%' }}>Document Title</th>
                <th>Document Number</th>
                <th style={{ width: '50px' }}></th>
              </tr>
            </thead>
            <tbody>
              {formState.documentRows.map((row, index) => (
                <tr key={index}>
                  <td>
                    <div className="f02-input-wrapper">
                      <input 
                        className={`f02-invisible-input ${hasRowError(index, 'title') ? 'error' : ''}`}
                        value={row.title} 
                        onChange={(e) => handleRowChange(index, 'title', e.target.value)}
                        onBlur={() => validateRow(index, 'title', row.title)}
                        disabled={isSubmitting}
                        placeholder={`Document title ${index + 1}`}
                      />
                      {hasRowError(index, 'title') && (
                        <div className="f02-error-message">{getRowErrorMessage(index, 'title')}</div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="f02-input-wrapper">
                      <input 
                        className={`f02-invisible-input ${hasRowError(index, 'number') ? 'error' : ''}`}
                        value={row.number} 
                        onChange={(e) => handleRowChange(index, 'number', e.target.value)}
                        onBlur={() => validateRow(index, 'number', row.number)}
                        disabled={isSubmitting}
                        placeholder="DOC-001"
                      />
                      {hasRowError(index, 'number') && (
                        <div className="f02-error-message">{getRowErrorMessage(index, 'number')}</div>
                      )}
                    </div>
                  </td>
                  <td>
                    {formState.documentRows.length > 1 && (
                      <button 
                        type="button"
                        className="f02-remove-btn"
                        onClick={() => removeRow(index)}
                        disabled={isSubmitting}
                        title="Remove row"
                      >
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {formState.documentRows.length < 10 && (
            <button 
              type="button"
              className="f02-add-btn"
              onClick={addRow}
              disabled={isSubmitting}
            >
              + Add Another Document
            </button>
          )}
        </div>

        {/* Signature Block */}
        <div className="f02-signature-row">
          <div className="f02-sig-cell">
            <label>Name:</label>
            <div className="f02-input-wrapper">
              <input 
                name="requesterName"
                className={`f02-invisible-input ${hasError('requesterName') ? 'error' : ''}`}
                value={formState.requesterName}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
              {hasError('requesterName') && (
                <div className="f02-error-message">{getErrorMessage('requesterName')}</div>
              )}
            </div>
          </div>
          <div className="f02-sig-cell">
            <label>Signature:</label>
            <input 
              name="requesterSignature"
              className="f02-invisible-input"
              value={formState.requesterSignature}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="Your signature"
            />
          </div>
          <div className="f02-sig-cell" style={{ borderRight: 'none' }}>
            <label>Date:</label>
            <div className="f02-input-wrapper">
              <input 
                type="date" 
                name="requesterDate"
                className={`f02-invisible-input ${hasError('requesterDate') ? 'error' : ''}`}
                value={formState.requesterDate}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={isSubmitting}
              />
              {hasError('requesterDate') && (
                <div className="f02-error-message">{getErrorMessage('requesterDate')}</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer with Action Buttons */}
      <div className="f02-footer-container">
        {/* Action buttons */}
        <div className="f02-action-buttons">
          <button
            type="button"
            className="f02-test-btn"
            onClick={testBackendConnection}
            disabled={isSubmitting}
            title="Test backend connection"
          >
            🔍 Test Backend
          </button>
          <button
            type="button"
            className="f02-draft-btn"
            onClick={saveAsDraft}
            disabled={isSubmitting}
            title="Save form as draft"
          >
            💾 Save Draft
          </button>
          <button
            type="button"
            className="f02-load-btn"
            onClick={loadDraft}
            disabled={isSubmitting}
            title="Load saved draft"
          >
            📂 Load Draft
          </button>
          <button
            type="button"
            className="f02-clear-btn"
            onClick={clearForm}
            disabled={isSubmitting}
            title="Clear all form data"
          >
            🗑️ Clear Form
          </button>
        </div>
        
        {/* Use FormFooter with onSubmit prop */}
        <FormFooter 
          onCancel={onBack} 
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitLabel={isSubmitting ? "Submitting..." : "Submit Form"}
          submitDisabled={Object.keys(errors).length > 0}
          cancelLabel="Cancel"
        />
      </div>
    </div>
  );
};

export default Form02;