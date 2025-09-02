import React, { useState } from 'react';
import useUndoStore from '../store/undoStore';
import { Send } from 'lucide-react';
import './PromptInput.css';

const PromptInput = () => {
  const [prompt, setPrompt] = useState('');
  const { performAiEdit, isLoading } = useUndoStore(state => ({
    performAiEdit: state.performAiEdit,
    isLoading: state.isLoading,
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    performAiEdit(prompt);
    setPrompt('');
  };

  return (
    <form className="prompt-container" onSubmit={handleSubmit}>
      <input
        type="text"
        className="prompt-input"
        placeholder={isLoading ? "AI is thinking..." : "Type your creative command..."}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={isLoading}
      />
      <button type="submit" className="prompt-button" disabled={isLoading || !prompt.trim()}>
        <Send />
      </button>
    </form>
  );
};

export default PromptInput;
