import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form12.css'; 

const Form12 = ({ onBack }) => {
  // Initial state with 5 rows
  const [rows, setRows] = useState(
    Array(5).fill({
      sn: '', title: '', docNumber: '', issueNumber: '', directorate: '', type: '', remark: ''
    })
  );

  const addRow = () => {
    setRows([...rows, { sn: '', title: '', docNumber: '', issueNumber: '', directorate: '', type: '', remark: '' }]);
  };

  const removeRow = () => {
    if (rows.length > 1) {
      setRows(rows.slice(0, -1));
    }
  };

  const handleInputChange = (index, field, value) => {
    const updatedRows = [...rows];
    updatedRows[index] = { ...updatedRows[index], [field]: value };
    setRows(updatedRows);
  };

  return (
    <div className="f12-wrapper">
      {/* Header locked to 1200px matching the reference */}
      <DocumentHeader 
        docTitle="MASTER LIST OF DOCUMENT FORM" 
        docNo="OF/DG/012" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      <div className="f12-content-container">
        {/* Large diagonal Watermark */}
        <div className="f12-watermark">APPROVED</div>

        <table className="f12-table">
          <thead>
            <tr>
              <th className="f12-col-sn">S. N</th>
              <th className="f12-col-title">Document Title</th>
              <th className="f12-col-num">Document Number</th>
              <th className="f12-col-issue">Issue Number</th>
              <th className="f12-col-dir">Directorate</th>
              <th className="f12-col-type">Type</th>
              <th className="f12-col-remark">Remark</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td><input type="text" value={row.sn} onChange={(e) => handleInputChange(index, 'sn', e.target.value)} /></td>
                <td><input type="text" value={row.title} onChange={(e) => handleInputChange(index, 'title', e.target.value)} /></td>
                <td><input type="text" value={row.docNumber} onChange={(e) => handleInputChange(index, 'docNumber', e.target.value)} /></td>
                <td><input type="text" value={row.issueNumber} onChange={(e) => handleInputChange(index, 'issueNumber', e.target.value)} /></td>
                <td><input type="text" value={row.directorate} onChange={(e) => handleInputChange(index, 'directorate', e.target.value)} /></td>
                <td><input type="text" value={row.type} onChange={(e) => handleInputChange(index, 'type', e.target.value)} /></td>
                <td><input type="text" value={row.remark} onChange={(e) => handleInputChange(index, 'remark', e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Action buttons hidden during print */}
        <div className="f12-row-controls">
          <button type="button" className="f12-btn-add" onClick={addRow}>+ </button>
          <button type="button" className="f12-btn-remove" onClick={removeRow}>- </button>
        </div>
      </div>

      {/* Footer precisely aligned with small gap */}
      <div className="f12-footer-section">
        
      
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form12;