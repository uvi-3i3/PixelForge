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
      <div className="merge-headings">
        <div>
          <h3>Original Image</h3>
          <p className="sub">Upload your original image here</p>
        </div>
        <div>
          <h3>Style Reference</h3>
          <p className="sub">Upload a style reference image (clothes, hairstyles, etc.)</p>
        </div>
      </div>
      <div className="upload-zones">
        <div {...getMainRootProps({ className: 'dropzone' })}>
          <input {...getMainInputProps()} />
          {mainImage ? (
            <img src={mainImage} alt="Main" className="preview-image" />
          ) : (
            <p>Drop your original image or click to browse</p>
          )}
        </div>
        <div className="plus-divider">+</div>
        <div {...getStyleRootProps({ className: 'dropzone' })}>
          <input {...getStyleInputProps()} />
          {styleImage ? (
            <img src={styleImage} alt="Style" className="preview-image" />
          ) : (
            <p>Drop your style reference or click to browse</p>
          )}
        </div>
      </div>
      <p className="merge-hint">Click the merge button to combine your images</p>
      <button onClick={performMerge} className="merge-button" disabled={isLoading || !mainImage || !styleImage}>
        merge
      </button>
    </div>
  );
};

export default MergeCanvas;
