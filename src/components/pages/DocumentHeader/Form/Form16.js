import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form16.css'; 

const Form16 = ({ onBack }) => {
  const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

  // Initial state set to 6 rows as requested
  const [rows, setRows] = useState(
    Array(6).fill({
      sn: '',
      directorate: '',
      schedule: Array(12).fill('')
    })
  );

  const [year, setYear] = useState('');

  const addRow = () => {
    setRows([...rows, { sn: '', directorate: '', schedule: Array(12).fill('') }]);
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

  const handleScheduleChange = (rowIndex, monthIndex, value) => {
    const updatedRows = [...rows];
    const newSchedule = [...updatedRows[rowIndex].schedule];
    newSchedule[monthIndex] = value;
    updatedRows[rowIndex].schedule = newSchedule;
    setRows(updatedRows);
  };

  return (
    <div className="f16-wrapper">
      <DocumentHeader 
        docTitle="ANNUAL AUDIT PROGRAM" 
        docNo="OF/DG/016" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      <div className="f16-content-container">
        <table className="f16-table">
          <thead>
            <tr>
              <th rowSpan="2" className="f16-col-sn">S.N.</th>
              <th rowSpan="2" className="f16-col-dir">Directorate/Service</th>
              <th colSpan="12" className="f16-year-header">
                Year: <input type="text" className="f16-year-input" value={year} onChange={(e) => setYear(e.target.value)} placeholder="____" />
              </th>
            </tr>
            <tr>
              {months.map((m) => (
                <th key={m} className="f16-month-col">{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx}>
                <td><input type="text" value={row.sn} onChange={(e) => handleInputChange(rIdx, 'sn', e.target.value)} /></td>
                <td><input type="text" value={row.directorate} onChange={(e) => handleInputChange(rIdx, 'directorate', e.target.value)} /></td>
                {row.schedule.map((val, mIdx) => (
                  <td key={mIdx}>
                    <input 
                      type="text" 
                      maxLength="4" 
                      className="f16-month-input"
                      value={val} 
                      onChange={(e) => handleScheduleChange(rIdx, mIdx, e.target.value)} 
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="f16-row-controls">
          <button type="button" className="f16-btn" onClick={addRow}>+ Add Row</button>
          <button type="button" className="f16-btn" onClick={removeRow}>- Remove Row</button>
        </div>

        <div className="f16-abbreviation-box">
          <div className="f16-abb-label">Abbreviation</div>
          <div className="f16-abb-list">
            <p>IA: Internal Audit</p>
            <p>MR: Management Review</p>
            <p>CA&V: Corrective Action and Verification</p>
          </div>
        </div>
      </div>

      <div className="f16-footer-section">
        
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form16;