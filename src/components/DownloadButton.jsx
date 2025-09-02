import React, { useState } from 'react';
import useUndoStore from '../store/undoStore';
import './DownloadButton.css';

const DownloadButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { editor } = useUndoStore();
  const { image, rotation, brightness, contrast } = editor;

  const handleDownload = (format) => {
    if (!image) return;

    const img = new Image();
    img.crossOrigin = 'anonymous'; // Handle CORS if image is from another domain
    img.src = image;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Set canvas dimensions based on rotation
      const radians = rotation * Math.PI / 180;
      const absCos = Math.abs(Math.cos(radians));
      const absSin = Math.abs(Math.sin(radians));
      canvas.width = img.width * absCos + img.height * absSin;
      canvas.height = img.width * absSin + img.height * absCos;

      // Apply filters
      ctx.filter = `brightness(${brightness}) contrast(${contrast})`;

      // Translate and rotate
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(radians);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      // Trigger download
      const link = document.createElement('a');
      link.download = `pixelforge_edit.${format}`;
      link.href = canvas.toDataURL(`image/${format}`);
      link.click();
    };

    setIsModalOpen(false);
  };

  return (
    <>
      <button 
        className="download-button" 
        onClick={() => setIsModalOpen(true)} 
        disabled={!image}
      >
        Download
      </button>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Select Format</h3>
            <button onClick={() => handleDownload('png')}>PNG</button>
            <button onClick={() => handleDownload('jpeg')}>JPEG</button>
            <button className="close-button" onClick={() => setIsModalOpen(false)}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
};

export default DownloadButton;