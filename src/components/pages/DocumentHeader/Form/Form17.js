import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form17.css'; 

const Form17 = ({ onBack }) => {
  // Summary section state
  const [summary, setSummary] = useState({
    auditee: '',
    auditNumber: '',
    dateOfAudit: '',
    auditors: '',
    standard: '',
    objectives: '',
    scope: ''
  });

  // Audit Plan table state - Reduced to 4 rows
  const [rows, setRows] = useState(
    Array(4).fill({ place: '', person: '', dateTime: '', auditor: '' })
  );

  const [signatureInfo, setSignatureInfo] = useState({ name: '', signature: '', date: '' });

  const handleSummaryChange = (field, value) => {
    setSummary({ ...summary, [field]: value });
  };

  const handleInputChange = (index, field, value) => {
    const updatedRows = [...rows];
    updatedRows[index] = { ...updatedRows[index], [field]: value };
    setRows(updatedRows);
  };

  const addRow = () => {
    setRows([...rows, { place: '', person: '', dateTime: '', auditor: '' }]);
  };

  const removeRow = () => {
    if (rows.length > 1) setRows(rows.slice(0, -1));
  };

  return (
    <div className="f17-wrapper">
      <DocumentHeader 
        docTitle="INTERNAL QUALITY AUDIT PLAN" 
        docNo="OF/DG/017" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      <div className="f17-content-container">
        {/* Section 1-7: Summary Info */}
        <div className="f17-summary-grid">
          {[
            { label: '1. AUDITEE:', key: 'auditee' },
            { label: '2. AUDIT NUMBER:', key: 'auditNumber' },
            { label: '3. DATE OF AUDIT:', key: 'dateOfAudit' },
            { label: '4. AUDITORS:', key: 'auditors' },
            { label: '5. STANDARD:', key: 'standard' },
            { label: '6. OBJECTIVES:', key: 'objectives' },
            { label: '7. SCOPE:', key: 'scope' },
          ].map((item) => (
            <div key={item.key} className="f17-summary-row">
              <div className="f17-summary-label">{item.label}</div>
              <input 
                type="text" 
                className="f17-summary-input" 
                value={summary[item.key]} 
                onChange={(e) => handleSummaryChange(item.key, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Section 8: Audit Plan Table */}
        <div className="f17-table-section">
          <h3 className="f17-section-title">8. AUDIT PLAN</h3>
          <table className="f17-table">
            <thead>
              <tr>
                <th className="f17-col-place">Place</th>
                <th className="f17-col-person">Person to be contacted</th>
                <th className="f17-col-date">Date and Time</th>
                <th className="f17-col-auditor">Auditor(s)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td><textarea value={row.place} onChange={(e) => handleInputChange(index, 'place', e.target.value)} /></td>
                  <td><textarea value={row.person} onChange={(e) => handleInputChange(index, 'person', e.target.value)} /></td>
                  <td><input type="text" value={row.dateTime} onChange={(e) => handleInputChange(index, 'dateTime', e.target.value)} /></td>
                  <td><textarea value={row.auditor} onChange={(e) => handleInputChange(index, 'auditor', e.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="f17-row-controls">
          <button type="button" className="f17-btn" onClick={addRow}>+ Add Row</button>
          <button type="button" className="f17-btn" onClick={removeRow}>- Remove Row</button>
        </div>

        {/* Signature Box */}
        <div className="f17-sig-box">
          <div className="f17-sig-item f17-sig-name">
            <label>Lead Auditor's Name:</label>
            <input type="text" onChange={(e) => setSignatureInfo({...signatureInfo, name: e.target.value})} />
          </div>
          <div className="f17-sig-item f17-sig-sign">
            <label>Signature:</label>
            <input type="text" onChange={(e) => setSignatureInfo({...signatureInfo, signature: e.target.value})} />
          </div>
          <div className="f17-sig-item f17-sig-date">
            <label>Date:</label>
            <input type="date" onChange={(e) => setSignatureInfo({...signatureInfo, date: e.target.value})} />
          </div>
        </div>
      </div>

      <div className="f17-footer-section">
      
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form17;