import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <div className="header">
      <div className="modes">
        <button className="mode-button active">[ Editor ]</button>
        <button className="mode-button">[ Merge ]</button>
      </div>
    </div>
  );
};

export default Header;
