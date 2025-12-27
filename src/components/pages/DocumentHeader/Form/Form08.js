import React, { useState } from 'react';
import DocumentHeader from '../../DocumentHeader/DocumentHeader'; 
import FormFooter from '../../DocumentHeader/FormFooter';
import './Form08.css'; 

const Form08 = ({ onBack, user }) => {
  const [formState, setFormState] = useState({
    fileNumber: '',
    reasons: '',
    authorizedBy: '',
    dateClosed: '',
    successiveFileNo: '',
    custodianName: user?.name || '', // Initialized with user name but editable
    signature: ''
  });

  const handleChange = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  return (
    <div className="f08-wrapper">
      {/* 1. Header Locked to 1200px */}
      <DocumentHeader 
        docTitle="FILE CLOSING FORM" 
        docNo="OF/DG/008" 
        issueNo="1" 
        pageInfo="Page 1 of 1"
      />

      {/* 2. Form Body with Outer Border */}
      <div className="f08-bordered-container">
        
        <div className="f08-title-section">
          <h1 className="f08-amh-title">የተዘጋ ፋይል</h1>
          <h2 className="f08-eng-title">Closed File</h2>
        </div>

        <div className="f08-form-body">
          {/* File Number centered with dots */}
          <div className="f08-file-no-row">
            <label>የፋይል ቁጥር / File Number</label>
            <input 
              name="fileNumber" 
              className="f08-dot-input f08-w-400" 
              value={formState.fileNumber}
              onChange={handleChange}
            />
          </div>

          <div className="f08-warning-text">
            <p>ከዚህ ፋይል ጋር ሰነድ ማያያዝ ወይም መጨመር ክልክል ነው</p>
            <p>Records or Documents shall not be added to this File</p>
          </div>

          <div className="f08-input-grid">
            {/* 1. Reasons Multi-line dots */}
            <div className="f08-field-group">
              <label className="f08-label-bold">1. የፋይሉ መዝጊያ ምክንያት / Reason(s) for closing this File</label>
              <textarea 
                name="reasons" 
                className="f08-dot-textarea" 
                value={formState.reasons}
                onChange={handleChange}
                spellCheck="false"
              ></textarea>
            </div>

            {/* 2. Authorized By */}
            <div className="f08-field-inline">
              <label>2. የዘጋው አካል ስልጣን / Closure is authorized by</label>
              <input 
                name="authorizedBy" 
                className="f08-dot-input" 
                value={formState.authorizedBy}
                onChange={handleChange} 
              />
            </div>

            {/* 3. Date Closed */}
            <div className="f08-field-inline">
              <label>3. የተዘጋበት ቀን / Date closed</label>
              <input 
                type="date" 
                name="dateClosed" 
                className="f08-dot-input" 
                value={formState.dateClosed}
                onChange={handleChange} 
              />
            </div>

            {/* 4. Successive File Number */}
            <div className="f08-field-inline">
              <label>4. ተከታይ የፋይል ቁጥር / The successive File Number</label>
              <input 
                name="successiveFileNo" 
                className="f08-dot-input" 
                value={formState.successiveFileNo}
                onChange={handleChange} 
              />
            </div>

            {/* 5. Custodian and Signature Section */}
            <div className="f08-signature-row">
              <div className="f08-sig-item">
                <label>5. የፋይል ደህንነት ጠባቂ ስም <br/> Name of the Custodian</label>
                <input 
                  name="custodianName" 
                  className="f08-solid-input" 
                  value={formState.custodianName} 
                  onChange={handleChange} 
                  placeholder="Enter name"
                />
              </div>
              <div className="f08-sig-item">
                <label>ፊርማ <br/> Signature</label>
                <input 
                  name="signature" 
                  className="f08-solid-input" 
                  value={formState.signature}
                  onChange={handleChange} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Footer Locked to 1200px */}
      <div className="f08-footer-fixed">
  
        <div className="f08-footer-notes">
         </div>
        <FormFooter onCancel={onBack} />
      </div>
    </div>
  );
};

export default Form08;