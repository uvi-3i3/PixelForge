import React from 'react';
import useUndoStore from '../store/undoStore';
import DownloadButton from './DownloadButton';
import './Header.css';

const Header = () => {
  const { currentMode, setMode } = useUndoStore();

  return (
    <div className="header">
      <div className="modes">
        <button 
          className={`mode-button ${currentMode === 'editor' ? 'active' : ''}`}
          onClick={() => setMode('editor')}
        >
          [ Editor ]
        </button>
        <button 
          className={`mode-button ${currentMode === 'merge' ? 'active' : ''}`}
          onClick={() => setMode('merge')}
        >
          [ Merge ]
        </button>
      </div>
      <DownloadButton />
    </div>
  );
};

export default Header;
