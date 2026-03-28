import React from 'react';

const Spinner = ({ fullPage = false, message = 'Loading...' }) => {
  if (fullPage) {
    return (
      <div className="spinner-overlay">
        <div className="spinner-wrap">
          <div className="spinner" />
          {message && <p className="spinner-msg">{message}</p>}
        </div>
      </div>
    );
  }

  return <div className="spinner spinner-sm" />;
};

export default Spinner;
