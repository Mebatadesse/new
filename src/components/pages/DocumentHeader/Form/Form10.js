import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form10.css'; 

const Form10 = ({ onBack }) => {
  const [rows, setRows] = useState(
    Array(5).fill({
      regNum: '', date: '', title: '', enclosures: '', 
      sentTo: '', fileNo: '', registeredBy: '', 
      implementation: '', signature: ''
    })
  );

  const addRow = () => {
    setRows([...rows, {
      regNum: '', date: '', title: '', enclosures: '', 
      sentTo: '', fileNo: '', registeredBy: '', 
      implementation: '', signature: ''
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
    <div className="f10-wrapper">
      <DocumentHeader 
        docTitle="OUTGOING DOCUMENT REGISTRATION FORM" 
        docNo="OF/DG/010" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      <div className="f10-content-container">
        <div className="f10-watermark">APPROVED</div>

        <table className="f10-table">
          <thead>
            <tr>
              <th className="f10-col-small">የምዝገባ ቁጥር <br/> Registration Number</th>
              <th className="f10-col-small">የተመዘገበበት ቀን <br/> Date Registered</th>
              <th className="f10-col-large">የሰነዱ ርዕስ/ጉዳይ <br/> Title of the Record/Document/Subject</th>
              <th className="f10-col-small">አባሪ <br/> Enclosures</th>
              <th className="f10-col-medium">ለማን ተላከ <br/> Send to</th>
              <th className="f10-col-medium">ኮፒው የተያያዘበት የፋይል ቁጥር <br/> File No. In which the Copy is Attached</th>
              <th className="f10-col-medium">ያስመዘገበው ስም እና ፊርማ <br/> Registered by Name & Sign.</th>
              <th className="f10-col-small">አፈፃፀም <br/> Implementation</th>
              <th className="f10-col-small">ፊርማ <br/> Signature</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td><input type="text" value={row.regNum} onChange={(e) => handleInputChange(index, 'regNum', e.target.value)} /></td>
                <td><input type="text" value={row.date} onChange={(e) => handleInputChange(index, 'date', e.target.value)} /></td>
                <td><input type="text" value={row.title} onChange={(e) => handleInputChange(index, 'title', e.target.value)} /></td>
                <td><input type="text" value={row.enclosures} onChange={(e) => handleInputChange(index, 'enclosures', e.target.value)} /></td>
                <td><input type="text" value={row.sentTo} onChange={(e) => handleInputChange(index, 'sentTo', e.target.value)} /></td>
                <td><input type="text" value={row.fileNo} onChange={(e) => handleInputChange(index, 'fileNo', e.target.value)} /></td>
                <td><input type="text" value={row.registeredBy} onChange={(e) => handleInputChange(index, 'registeredBy', e.target.value)} /></td>
                <td><input type="text" value={row.implementation} onChange={(e) => handleInputChange(index, 'implementation', e.target.value)} /></td>
                <td><input type="text" value={row.signature} onChange={(e) => handleInputChange(index, 'signature', e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="f10-row-controls">
          <button type="button" className="f10-btn-add" onClick={addRow}> + </button>
          <button type="button" className="f10-btn-remove" onClick={removeRow}> -</button>
        </div>
      </div>

      <div className="f10-footer-section">
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form10;