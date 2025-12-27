import React, { useState, useEffect } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader';
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form1.css';

const Form01_Creation = ({ onBack, user }) => {
    const [formState, setFormState] = useState({
        requestType: 'new',
        docTitle: '',
        docNo: '',
        issueNo: '',
        affectedProcesses: '',
        processOwner: '',
        justification: '',
        enclosure: '',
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
        const savedDraft = localStorage.getItem('form01_draft');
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

    const handleTypeChange = (type) => {
        setFormState(prev => ({ ...prev, requestType: type }));
        if (type !== 'change') {
            setFormState(prev => ({
                ...prev,
                requestType: type,
                docTitle: '',
                docNo: '',
                issueNo: ''
            }));
        }
    };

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
            case 'affectedProcesses':
                if (!value.trim()) {
                    fieldErrors.push('Affected Process(es) is required');
                } else if (value.length < 3) {
                    fieldErrors.push('Process name must be at least 3 characters');
                }
                break;

            case 'processOwner':
                if (!value.trim()) {
                    fieldErrors.push('Process owner is required');
                } else if (value.length < 2) {
                    fieldErrors.push('Process owner name must be at least 2 characters');
                }
                break;

            case 'justification':
                if (!value.trim()) {
                    fieldErrors.push('Justification for the request is required');
                } else if (value.length < 10) {
                    fieldErrors.push('Justification must be at least 10 characters');
                } else if (value.length > 1000) {
                    fieldErrors.push('Justification must not exceed 1000 characters');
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

            case 'docNo':
                if (formState.requestType === 'change' && !value.trim()) {
                    fieldErrors.push('Document number is required for document change');
                }
                break;

            case 'docTitle':
                if (formState.requestType === 'change' && !value.trim()) {
                    fieldErrors.push('Document title is required for document change');
                }
                break;

            case 'issueNo':
                if (formState.requestType === 'change' && !value.trim()) {
                    fieldErrors.push('Issue number is required for document change');
                }
                break;
        default:
          // No validation for other fields, or you could add a generic validation
          console.log(`No specific validation for field: ${fieldName}`);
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

    const validateForm = () => {
        const newErrors = {};

        if (!formState.affectedProcesses.trim()) {
            newErrors.affectedProcesses = ['Affected Process(es) is required'];
        } else if (formState.affectedProcesses.length < 3) {
            newErrors.affectedProcesses = ['Process name must be at least 3 characters'];
        }

        if (!formState.processOwner.trim()) {
            newErrors.processOwner = ['Process owner is required'];
        } else if (formState.processOwner.length < 2) {
            newErrors.processOwner = ['Process owner name must be at least 2 characters'];
        }

        if (!formState.justification.trim()) {
            newErrors.justification = ['Justification for the request is required'];
        } else if (formState.justification.length < 10) {
            newErrors.justification = ['Justification must be at least 10 characters'];
        }

        if (!formState.requesterName.trim()) {
            newErrors.requesterName = ['Requester name is required'];
        } else if (formState.requesterName.length < 2) {
            newErrors.requesterName = ['Name must be at least 2 characters'];
        }

        if (!formState.requesterDate) {
            newErrors.requesterDate = ['Date is required'];
        }

        if (formState.requestType === 'change') {
            if (!formState.docTitle.trim()) {
                newErrors.docTitle = ['Document title is required for document change'];
            }

            if (!formState.docNo.trim()) {
                newErrors.docNo = ['Document number is required for document change'];
            }

            if (!formState.issueNo.trim()) {
                newErrors.issueNo = ['Issue number is required for document change'];
            }
        }

        setErrors(newErrors);
        setTouched(prev => ({
            ...prev,
            affectedProcesses: true,
            processOwner: true,
            justification: true,
            requesterName: true,
            requesterDate: true,
            docTitle: formState.requestType === 'change',
            docNo: formState.requestType === 'change',
            issueNo: formState.requestType === 'change'
        }));

        return Object.keys(newErrors).length === 0;
    };

    const hasError = (fieldName) => {
        return touched[fieldName] && errors[fieldName];
    };

    const getErrorMessage = (fieldName) => {
        return errors[fieldName] ? errors[fieldName][0] : '';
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
        console.log('=== FORM SUBMISSION STARTED ===');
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
                requestType: formState.requestType,
                documentDetails: {
                    title: formState.docTitle,
                    documentNumber: formState.docNo,
                    issueNumber: formState.issueNo
                },
                processDetails: {
                    affectedProcesses: formState.affectedProcesses,
                    processOwner: formState.processOwner
                },
                justification: formState.justification,
                enclosure: formState.enclosure,
                requesterDetails: {
                    name: formState.requesterName,
                    signature: formState.requesterSignature,
                    date: formState.requesterDate
                },
                submittedAt: new Date().toISOString()
            };

            // Prepare backend payload - FIXED: Ensure all fields are properly formatted
            const requestPayload = {
                formId: 'form-01',
                formType: 'creation',
                formName: 'Document Creation Form',
                formNumber: 'OF/DG/001',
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
                timeout: 10000 // Added timeout option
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
                localStorage.removeItem('form01_draft');

                // Show success with details
                const successMessage = `✅ Form submitted successfully!\n\n` +
                    `Form: ${result.data?.formName || 'Document Creation Form'}\n` +
                    `Submission ID: ${result.data?._id?.substring(0, 12) || 'N/A'}\n` +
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
                localStorage.setItem('form01_emergency_save', JSON.stringify(emergencySave));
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

        localStorage.setItem('form01_draft', JSON.stringify(draftData));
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
        const savedDraft = localStorage.getItem('form01_draft');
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
                requestType: 'new',
                docTitle: '',
                docNo: '',
                issueNo: '',
                affectedProcesses: '',
                processOwner: '',
                justification: '',
                enclosure: '',
                requesterName: user?.name || '',
                requesterSignature: '',
                requesterDate: new Date().toISOString().split('T')[0]
            });
            setErrors({});
            setTouched({});
            setSubmitStatus({ success: null, message: '' });
        }
    };

    // Check for emergency saves
    const checkEmergencySaves = () => {
        const emergencySave = localStorage.getItem('form01_emergency_save');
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

    return (
        <div className="f01-wrapper">
            <DocumentHeader
                docTitle="DOCUMENT CREATION FORM"
                docNo="OF/DG/001"
                issueNo="1"
                pageInfo="Page 1 of 1"
            />

            {/* Status message */}
            {submitStatus.message && (
                <div className={`f01-status-message ${submitStatus.success ? 'success' : 'error'}`}>
                    {submitStatus.message}
                </div>
            )}

            {/* Validation summary */}
            {Object.keys(errors).length > 0 && (
                <div className="f01-validation-summary">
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
            <div className="f01-connection-status">
                <div className="f01-debug-info">
                    <small>
                        <strong>User:</strong> {user?.name || 'Not logged in'} |
                        <strong>ID:</strong> {user?.employeeId || user?.id || 'N/A'} |
                        <strong>Dept:</strong> {user?.department || 'N/A'}
                    </small>
                </div>
                {backendStatus && (
                    <div className={`f01-backend-status ${backendStatus.connected ? 'connected' : 'disconnected'}`}>
                        <small>
                            <strong>Backend:</strong> {backendStatus.connected ? '✅ Connected' : '❌ Disconnected'} |
                            <strong>MongoDB:</strong> {backendStatus.mongodb ? '✅ Connected' : '❌ Disconnected'} |
                            <button 
                                onClick={testBackendConnection}
                                className="f01-refresh-btn"
                                title="Refresh connection status"
                            >
                                🔄
                            </button>
                            <button 
                                onClick={checkEmergencySaves}
                                className="f01-emergency-btn"
                                title="Check for emergency saves"
                            >
                                ⚠️
                            </button>
                        </small>
                    </div>
                )}
            </div>

            <div className="f01-ghost-body">

                <div className="f01-section-header">
                    PART 1: TO BE COMPLETED BY THE REQUESTER
                </div>

                <div className="f01-row-padding">
                    <p>Please identify the type of request by <strong>☑ Mark</strong></p>
                    <div className="f01-checkbox-group">
                        <div className="f01-checkbox-item">
                            <span>New document:</span>
                            <input
                                type="checkbox"
                                className="f01-real-checkbox"
                                checked={formState.requestType === 'new'}
                                onChange={() => handleTypeChange('new')}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="f01-checkbox-item">
                            <span>Document Change:</span>
                            <input
                                type="checkbox"
                                className="f01-real-checkbox"
                                checked={formState.requestType === 'change'}
                                onChange={() => handleTypeChange('change')}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="f01-checkbox-item">
                            <span>External document:</span>
                            <input
                                type="checkbox"
                                className="f01-real-checkbox"
                                checked={formState.requestType === 'external'}
                                onChange={() => handleTypeChange('external')}
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>
                </div>

                <table className="f01-change-table">
                    <tbody>
                        <tr>
                            <td className="f01-side-label">For document Change Indicate:</td>
                            <td className="f01-input-cell">
                                <label>Doc. Title:</label>
                                <div className="f01-input-wrapper">
                                    <input
                                        name="docTitle"
                                        className={`f01-invisible-input ${hasError('docTitle') ? 'error' : ''}`}
                                        value={formState.docTitle}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting || formState.requestType !== 'change'}
                                        placeholder={formState.requestType === 'change' ? "Enter document title" : "N/A"}
                                    />
                                    {hasError('docTitle') && (
                                        <div className="f01-error-message">{getErrorMessage('docTitle')}</div>
                                    )}
                                </div>
                            </td>
                            <td className="f01-input-cell">
                                <label>Doc. No.:</label>
                                <div className="f01-input-wrapper">
                                    <input
                                        name="docNo"
                                        className={`f01-invisible-input ${hasError('docNo') ? 'error' : ''}`}
                                        value={formState.docNo}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting || formState.requestType !== 'change'}
                                        placeholder={formState.requestType === 'change' ? "Enter document number" : "N/A"}
                                    />
                                    {hasError('docNo') && (
                                        <div className="f01-error-message">{getErrorMessage('docNo')}</div>
                                    )}
                                </div>
                            </td>
                            <td className="f01-input-cell">
                                <label>Issue No.:</label>
                                <div className="f01-input-wrapper">
                                    <input
                                        name="issueNo"
                                        className={`f01-invisible-input ${hasError('issueNo') ? 'error' : ''}`}
                                        value={formState.issueNo}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting || formState.requestType !== 'change'}
                                        placeholder={formState.requestType === 'change' ? "Enter issue number" : "N/A"}
                                    />
                                    {hasError('issueNo') && (
                                        <div className="f01-error-message">{getErrorMessage('issueNo')}</div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <table className="f01-main-table">
                    <tbody>
                        <tr>
                            <td className="f01-num-label">1. Affected Process(es):</td>
                            <td>
                                <div className="f01-input-wrapper">
                                    <input
                                        name="affectedProcesses"
                                        className={`f01-invisible-input ${hasError('affectedProcesses') ? 'error' : ''}`}
                                        value={formState.affectedProcesses}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting}
                                        placeholder="e.g., Quality Control, Manufacturing"
                                    />
                                    {hasError('affectedProcesses') && (
                                        <div className="f01-error-message">{getErrorMessage('affectedProcesses')}</div>
                                    )}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="f01-num-label">2. Process owner:</td>
                            <td>
                                <div className="f01-input-wrapper">
                                    <input
                                        name="processOwner"
                                        className={`f01-invisible-input ${hasError('processOwner') ? 'error' : ''}`}
                                        value={formState.processOwner}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting}
                                        placeholder="Enter process owner name"
                                    />
                                    {hasError('processOwner') && (
                                        <div className="f01-error-message">{getErrorMessage('processOwner')}</div>
                                    )}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="f01-num-label" style={{ verticalAlign: 'top' }}>3. Justification for the request:</td>
                            <td>
                                <div className="f01-input-wrapper">
                                    <textarea
                                        name="justification"
                                        className={`f01-invisible-textarea ${hasError('justification') ? 'error' : ''}`}
                                        value={formState.justification}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        disabled={isSubmitting}
                                        placeholder="Explain why this document is needed..."
                                        rows="3"
                                    />
                                    {hasError('justification') && (
                                        <div className="f01-error-message">{getErrorMessage('justification')}</div>
                                    )}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="f01-num-label">4. Enclosure (Title and No. of pages):</td>
                            <td>
                                <input
                                    name="enclosure"
                                    className="f01-invisible-input"
                                    value={formState.enclosure}
                                    onChange={handleChange}
                                    disabled={isSubmitting}
                                    placeholder="e.g., Appendix A (5 pages)"
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div className="f01-signature-grid">
                    <div className="f01-sig-box">
                        <label>Name:</label>
                        <div className="f01-input-wrapper">
                            <input
                                name="requesterName"
                                className={`f01-invisible-input ${hasError('requesterName') ? 'error' : ''}`}
                                value={formState.requesterName}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                disabled={isSubmitting}
                            />
                            {hasError('requesterName') && (
                                <div className="f01-error-message">{getErrorMessage('requesterName')}</div>
                            )}
                        </div>
                    </div>
                    <div className="f01-sig-box">
                        <label>Signature:</label>
                        <input
                            name="requesterSignature"
                            className="f01-invisible-input"
                            value={formState.requesterSignature}
                            onChange={handleChange}
                            disabled={isSubmitting}
                            placeholder="Your signature/initials"
                        />
                    </div>
                    <div className="f01-sig-box">
                        <label>Date:</label>
                        <div className="f01-input-wrapper">
                            <input
                                type="date"
                                name="requesterDate"
                                className={`f01-invisible-input ${hasError('requesterDate') ? 'error' : ''}`}
                                value={formState.requesterDate}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                disabled={isSubmitting}
                            />
                            {hasError('requesterDate') && (
                                <div className="f01-error-message">{getErrorMessage('requesterDate')}</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="f01-footer-outside">
                {/* Action buttons */}
                <div className="f01-action-buttons">
                    <button
                        type="button"
                        className="f01-test-btn"
                        onClick={testBackendConnection}
                        disabled={isSubmitting}
                        title="Test backend connection"
                    >
                        🔍 Test Backend
                    </button>
                    <button
                        type="button"
                        className="f01-draft-btn"
                        onClick={saveAsDraft}
                        disabled={isSubmitting}
                        title="Save form as draft"
                    >
                        💾 Save Draft
                    </button>
                    <button
                        type="button"
                        className="f01-load-btn"
                        onClick={loadDraft}
                        disabled={isSubmitting}
                        title="Load saved draft"
                    >
                        📂 Load Draft
                    </button>
                    <button
                        type="button"
                        className="f01-clear-btn"
                        onClick={clearForm}
                        disabled={isSubmitting}
                        title="Clear all form data"
                    >
                        🗑️ Clear Form
                    </button>
                </div>

                {/* FormFooter */}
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

export default Form01_Creation;