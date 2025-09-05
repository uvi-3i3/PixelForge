import React, { useState, useRef, useEffect } from 'react';
import { Crop, RotateCcw, RotateCw, Brush, Undo, Redo, Sun, Droplets } from 'lucide-react';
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

  const [hoveredTool, setHoveredTool] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const toolbarRef = useRef(null);
  const [rotateSpin, setRotateSpin] = useState(false);

  useEffect(() => {
    const handleOutside = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setActiveTool(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const ToolTile = ({ id, icon: Icon, label, onClick, disabled, extraClass = '' }) => (
    <div className="flex flex-col items-center gap-1">
      <button
        className={`tool-button ${activeTool === id ? 'active' : ''} ${disabled ? 'disabled' : ''} ${extraClass}`}
        onClick={onClick}
        onMouseEnter={() => setHoveredTool(id)}
        onMouseLeave={() => setHoveredTool(null)}
        disabled={disabled}
        title={label}
      >
        <Icon size={20} />
      </button>
      <span className={`text-[11px] ${disabled ? 'opacity-50' : ''}`}>{label}</span>
    </div>
  );

  const SliderRow = ({ id, icon: Icon, label, value, onChange, containerClass = '' }) => {
    const isShown = hoveredTool === id || activeTool === id;
    return (
      <div className={`flex flex-col items-center gap-2 w-full ${containerClass}`}>
        <div className="flex items-center justify-center gap-3 min-h-[48px]">
          {!isShown && (
            <button
              className={`tool-button ${activeTool === id ? 'active' : ''}`}
              onMouseEnter={() => setHoveredTool(id)}
              onMouseLeave={() => setHoveredTool(null)}
              onClick={() => setActiveTool(activeTool === id ? null : id)}
              title={label}
            >
              <Icon size={20} />
            </button>
          )}
          {isShown && (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                onMouseUp={() => recordFilterAdjustment(id)}
                onTouchEnd={() => recordFilterAdjustment(id)}
                className="w-24"
              />
              <span className="text-xs text-muted-foreground w-8 text-right">{Math.round(value * 100)}%</span>
            </div>
          )}
        </div>
        <span className="text-[11px] text-center">{label}</span>
      </div>
    );
  };

  return (
    <div className="sidebar" ref={toolbarRef}>
      <div>
        <div className="tool-group undo-redo-group">
          <ToolTile id="undo" icon={Undo} label="undo" onClick={undo} disabled={past.length === 0} />
          <ToolTile id="redo" icon={Redo} label="redo" onClick={redo} disabled={future.length === 0} />
        </div>
        <div className="tool-group">
          <div className="tool-row">
            <ToolTile id="select" icon={Brush} label="select" onClick={() => toggleMasking(!isMasking)} />
            <ToolTile id="crop" icon={Crop} label="crop" onClick={() => toggleCropping(!isCropping)} />
          </div>
          <ToolTile id="rotate" icon={RotateCw} label="rotate" extraClass={rotateSpin ? 'spin-once' : ''} onClick={() => { setRotation(rotation + 90); setRotateSpin(true); setTimeout(() => setRotateSpin(false), 350); }} />
        </div>
        <div className="tool-group">
          <SliderRow containerClass="slider-offset slider-offset-first" id="brightness" icon={Sun} label="brightness tool" value={brightness} onChange={(v) => adjustFilter('brightness', v)} />
          <SliderRow containerClass="slider-offset" id="contrast" icon={Droplets} label="saturation tool" value={contrast} onChange={(v) => adjustFilter('contrast', v)} />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
