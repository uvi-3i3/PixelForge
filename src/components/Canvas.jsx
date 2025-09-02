import React, { useState, useRef, useEffect } from 'react';
import useUndoStore from '../store/undoStore';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import './Canvas.css';

// (getCroppedImg helper function is unchanged)

const Canvas = () => {
  const store = useUndoStore(state => state);
  const { present, setImage, applyCrop, toggleCropping, setMaskData } = store;
  const { image, rotation, brightness, contrast, isCropping, isMasking } = present;

  const [crop, setCrop] = useState();
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Effect to handle drawing on the mask canvas
  useEffect(() => {
    const canvas = maskCanvasRef.current;
    if (!canvas || !isMasking) return;
    const ctx = canvas.getContext('2d');

    const getCoords = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const startDrawing = (e) => {
      setIsDrawing(true);
      const { x, y } = getCoords(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    };

    const draw = (e) => {
      if (!isDrawing) return;
      const { x, y } = getCoords(e);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255,0,0,0.7)';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    const stopDrawing = () => {
      if (!isDrawing) return;
      setIsDrawing(false);
      ctx.closePath();
      setMaskData(canvas.toDataURL()); // Save mask data to store
    };

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseleave', stopDrawing);
    };
  }, [isMasking, isDrawing, setMaskData]);

  // (Other functions like onImageLoad, handleApplyCrop, processFile, etc. are mostly unchanged)

  const processFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  return (
    <div className="canvas-container">
      <div className="canvas">
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        {!image && (
          <div
            className="drop-zone"
            onClick={() => fileInputRef.current.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              processFile(e.dataTransfer.files[0]);
            }}
          >
            Drag & Drop an image here or click to upload
          </div>
        )}
        {image && (
          <div className="image-wrapper">
            {/* ... (ReactCrop or img logic is mostly unchanged) ... */}
            <img src={image} ref={imgRef} className="uploaded-image" style={{ transform: `rotate(${rotation}deg)`, filter: `brightness(${brightness}) contrast(${contrast})` }} alt="uploaded" />
            {isMasking && (
              <canvas
                ref={maskCanvasRef}
                className="mask-canvas"
                width={imgRef.current?.clientWidth}
                height={imgRef.current?.clientHeight}
              />
            )}
          </div>
        )}
      </div>
      {/* ... (crop-actions are unchanged) ... */}
    </div>
  );
};

export default Canvas;
