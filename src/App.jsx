import React from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import PromptInput from './components/PromptInput';
import MergeCanvas from './components/MergeCanvas';
import useUndoStore from './store/undoStore';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import './App.css';

function App() {
  const { currentMode } = useUndoStore();
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  return (
    <div className="app">
      <Header />
      <div className="main-content">
        {currentMode === 'editor' && <Sidebar />}
        <div className="content-area">
          {currentMode === 'editor' ? (
            <>
              <Canvas />
              <PromptInput />
            </>
          ) : (
            <MergeCanvas />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;