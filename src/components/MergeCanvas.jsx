import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import useUndoStore from '../store/undoStore';
import './MergeCanvas.css';

const MergeCanvas = () => {
  const {
    merge,
    isLoading,
    setMergeImages,
    performMerge,
  } = useUndoStore();

  const { mainImage, styleImage, mergedImage } = merge;

  const onDropMain = useCallback(acceptedFiles => {
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onload = () => {
      setMergeImages(reader.result, styleImage);
    };
    reader.readAsDataURL(file);
  }, [styleImage, setMergeImages]);

  const onDropStyle = useCallback(acceptedFiles => {
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onload = () => {
      setMergeImages(mainImage, reader.result);
    };
    reader.readAsDataURL(file);
  }, [mainImage, setMergeImages]);

  const { getRootProps: getMainRootProps, getInputProps: getMainInputProps } = useDropzone({ onDrop: onDropMain, accept: 'image/*' });
  const { getRootProps: getStyleRootProps, getInputProps: getStyleInputProps } = useDropzone({ onDrop: onDropStyle, accept: 'image/*' });

  if (isLoading) {
    return <div className="loading-spinner"></div>;
  }

  if (mergedImage) {
    return (
      <div className="merge-canvas-result">
        <img src={mergedImage} alt="Merged Result" />
      </div>
    );
  }

  return (
    <div className="merge-canvas-container">
      <div className="upload-zones">
        <div {...getMainRootProps({ className: 'dropzone' })}>
          <input {...getMainInputProps()} />
          {mainImage ? 
            <img src={mainImage} alt="Main" className="preview-image" /> : 
            <p>Upload Main Image (e.g., Person)</p>
          }
        </div>
        <div {...getStyleRootProps({ className: 'dropzone' })}>
          <input {...getStyleInputProps()} />
          {styleImage ? 
            <img src={styleImage} alt="Style" className="preview-image" /> : 
            <p>Upload Style Image (e.g., Dress)</p>
          }
        </div>
      </div>
      {mainImage && styleImage && (
        <button onClick={performMerge} className="merge-button" disabled={isLoading}>
          Merge Images
        </button>
      )}
    </div>
  );
};

export default MergeCanvas;