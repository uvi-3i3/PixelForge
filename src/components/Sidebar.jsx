import React from 'react';
import { Crop, RotateCcw, RotateCw, Brush, Undo, Redo } from 'lucide-react';
import useUndoStore from '../store/undoStore';
import './Sidebar.css';

const Sidebar = () => {
  const {
    editor,
    setRotation,
    toggleCropping,
    toggleMasking,
    adjustFilter,
    recordFilterAdjustment,
    undo,
    redo,
    past,
    future,
  } = useUndoStore();

  const { rotation, isCropping, isMasking, brightness, contrast } = editor;

  return (
    <div className="sidebar">
      <div>
        <div className="tool-group undo-redo-group">
          <button 
            className={`tool-button ${past.length === 0 ? 'disabled' : ''}`} 
            onClick={undo}
            disabled={past.length === 0}
            title={`Undo (${past.length} actions available)`}
          >
            <Undo /> Undo
          </button>
          <button 
            className={`tool-button ${future.length === 0 ? 'disabled' : ''}`} 
            onClick={redo}
            disabled={future.length === 0}
            title={`Redo (${future.length} actions available)`}
          >
            <Redo /> Redo
          </button>
        </div>
        <div className="tool-group">
          <button className={`tool-button ${isMasking ? 'active' : ''}`} onClick={() => toggleMasking(!isMasking)}><Brush /> Select Object</button>
          <button className={`tool-button ${isCropping ? 'active' : ''}`} onClick={() => toggleCropping(!isCropping)}><Crop /> Crop</button>
          <button className="tool-button" onClick={() => setRotation(rotation - 90)}><RotateCcw /> Rotate Left</button>
          <button className="tool-button" onClick={() => setRotation(rotation + 90)}><RotateCw /> Rotate Right</button>
        </div>
        <div className="tool-group">
          <label>Brightness</label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={brightness}
            onChange={(e) => adjustFilter('brightness', parseFloat(e.target.value))}
            onMouseUp={() => recordFilterAdjustment('brightness')}
            onTouchEnd={() => recordFilterAdjustment('brightness')}
          />
          <label>Contrast</label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={contrast}
            onChange={(e) => adjustFilter('contrast', parseFloat(e.target.value))}
            onMouseUp={() => recordFilterAdjustment('contrast')}
            onTouchEnd={() => recordFilterAdjustment('contrast')}
          />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;