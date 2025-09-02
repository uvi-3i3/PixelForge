import React from 'react';
import { Crop, RotateCcw, RotateCw, Undo2, Redo2, Brush } from 'lucide-react';
import useUndoStore from '../store/undoStore';
import './Sidebar.css';

const Sidebar = () => {
  const store = useUndoStore(state => state);
  const { present, past, future, setRotation, toggleCropping, toggleMasking, undo, redo } = store;
  const { rotation, isCropping, isMasking } = present;

  return (
    <div className="sidebar">
      <div>
        <div className="tool-group undo-redo-group">
          <button className="tool-button" onClick={undo} disabled={past.length === 0}><Undo2 /> Undo</button>
          <button className="tool-button" onClick={redo} disabled={future.length === 0}><Redo2 /> Redo</button>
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
            value={present.brightness}
            onChange={(e) => store.adjustFilter('brightness', parseFloat(e.target.value))}
            onMouseUp={store.recordFilterAdjustment}
            onTouchEnd={store.recordFilterAdjustment}
          />
          <label>Contrast</label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={present.contrast}
            onChange={(e) => store.adjustFilter('contrast', parseFloat(e.target.value))}
            onMouseUp={store.recordFilterAdjustment}
            onTouchEnd={store.recordFilterAdjustment}
          />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;