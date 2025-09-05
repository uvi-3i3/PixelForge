import React, { useState, useRef, useEffect } from 'react';
import useUndoStore from '../store/undoStore';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import { Upload } from 'lucide-react';
import 'react-image-crop/dist/ReactCrop.css';
import './Canvas.css';

function getCroppedImg(image, crop, rotation = 0) {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');

  const TO_RADIANS = Math.PI / 180;
  const rotatedAngle = rotation * TO_RADIANS;

  ctx.save();
  ctx.translate(crop.width / 2, crop.height / 2);
  ctx.rotate(rotatedAngle);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(
    image,
    -image.naturalWidth / 2,
    -image.naturalHeight / 2,
    image.naturalWidth,
    image.naturalHeight
  );
  ctx.restore();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(URL.createObjectURL(blob));
    }, 'image/png');
  });
}

const Canvas = () => {
  const {
    editor,
    setImage,
    applyCrop,
    toggleCropping,
    setMaskData,
  } = useUndoStore();

  const [dragOver, setDragOver] = useState(false);

  const { image, rotation, brightness, contrast, isCropping, isMasking } = editor;

  const [crop, setCrop] = useState();
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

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
      setMaskData(canvas.toDataURL());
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

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1, // aspect ratio 1:1
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  };

  const handleApplyCrop = async () => {
    if (!crop || !imgRef.current) return;
    const croppedImageUrl = await getCroppedImg(imgRef.current, crop, rotation);
    applyCrop(croppedImageUrl);
    toggleCropping(false);
  };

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
            className={`drop-zone ${dragOver ? 'drag-over' : ''}`}
            onClick={() => fileInputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragEnter={() => setDragOver(true)}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              processFile(e.dataTransfer.files[0]);
            }}
          >
            <Upload size={36} />
            <div className="hint-title">AI powered image editing tool</div>
            <div className="hint-sub">Drop your image here or click to upload</div>
            <div className="hint-small">Supports PNG, JPG, GIF, and WebP formats</div>
          </div>
        )}
        {image && (
          <div className="image-wrapper">
            {isCropping ? (
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCrop(c)}
              >
                <img
                  ref={imgRef}
                  src={image}
                  style={{ transform: `rotate(${rotation}deg)` }}
                  onLoad={onImageLoad}
                  alt="Crop me"
                />
              </ReactCrop>
            ) : (
              <img
                ref={imgRef}
                src={image}
                className="uploaded-image"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  filter: `brightness(${brightness}) contrast(${contrast})`,
                }}
                alt="uploaded"
              />
            )}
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
      {isCropping && (
        <div className="crop-actions">
          <button onClick={handleApplyCrop}>Apply Crop</button>
          <button onClick={() => toggleCropping(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
};

export default Canvas;
