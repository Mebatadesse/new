import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form15.css'; 

const Form15 = ({ onBack }) => {
  // Initial state with 5 rows
  const [rows, setRows] = useState(
    Array(5).fill({
      nonConformity: '', ncrNo: '', rootCauses: '', actions: '', 
      realizationDate: '', followUpDate: '', responsibility: '', 
      isClosed: false, isNotClosed: false
    })
  );

  const [plannerInfo, setPlannerInfo] = useState({ name: '', date: '' });

  const addRow = () => {
    setRows([...rows, {
      nonConformity: '', ncrNo: '', rootCauses: '', actions: '', 
      realizationDate: '', followUpDate: '', responsibility: '', 
      isClosed: false, isNotClosed: false
    }]);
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
    <div className="f15-wrapper">
      <DocumentHeader 
        docTitle="CORRECTIVE ACTION PLAN" 
        docNo="OF/DG/015" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      <div className="f15-content-container">
        <div className="f15-watermark">APPROVED</div>

        {/* Top Registration Section */}
        <div className="f15-top-info-box">
          <div className="f15-info-item f15-border-right">
            <label>Name of the Function: <br/> (Planner)</label>
            <input 
              type="text" 
              value={plannerInfo.name} 
              onChange={(e) => setPlannerInfo({...plannerInfo, name: e.target.value})} 
            />
          </div>
          <div className="f15-info-item">
            <label>Date:</label>
            <input 
              type="date" 
              value={plannerInfo.date} 
              onChange={(e) => setPlannerInfo({...plannerInfo, date: e.target.value})} 
            />
          </div>
        </div>

        {/* Main Table */}
        <table className="f15-table">
          <thead>
            <tr>
              <th rowSpan="2" className="f15-col-long">Actual/Potential Non-conformities</th>
              <th rowSpan="2" className="f15-col-ncr">NCR No. <br/> (if applicable)</th>
              <th rowSpan="2" className="f15-col-long">Root Causes</th>
              <th rowSpan="2" className="f15-col-long">Actions to be taken</th>
              <th rowSpan="2" className="f15-col-date">Specific Date of Realization</th>
              <th rowSpan="2" className="f15-col-date">Follow-up Date(s)</th>
              <th rowSpan="2" className="f15-col-resp">Responsibility</th>
              <th colSpan="2">Corrective Action Status</th>
            </tr>
            <tr>
              <th className="f15-status-sub">Closed</th>
              <th className="f15-status-sub">Not Closed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td><textarea onChange={(e) => handleInputChange(index, 'nonConformity', e.target.value)} /></td>
                <td><input type="text" onChange={(e) => handleInputChange(index, 'ncrNo', e.target.value)} /></td>
                <td><textarea onChange={(e) => handleInputChange(index, 'rootCauses', e.target.value)} /></td>
                <td><textarea onChange={(e) => handleInputChange(index, 'actions', e.target.value)} /></td>
                <td><input type="date" onChange={(e) => handleInputChange(index, 'realizationDate', e.target.value)} /></td>
                <td><input type="text" onChange={(e) => handleInputChange(index, 'followUpDate', e.target.value)} /></td>
                <td><input type="text" onChange={(e) => handleInputChange(index, 'responsibility', e.target.value)} /></td>
                <td className="f15-center-check"><input type="checkbox" onChange={(e) => handleInputChange(index, 'isClosed', e.target.checked)} /></td>
                <td className="f15-center-check"><input type="checkbox" onChange={(e) => handleInputChange(index, 'isNotClosed', e.target.checked)} /></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="f15-row-controls">
          <button type="button" onClick={addRow}>+ </button>
          <button type="button" onClick={removeRow}>- </button>
        </div>

        <p className="f15-nb-note">
          N.B: The action plan shall be by the responsible function and a copy of the plan shall be submitted to the Quality Manager
        </p>
      </div>

      <div className="f15-footer-section">

        
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form15;