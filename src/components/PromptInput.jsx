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
    <form onSubmit={handleSubmit} className="prompt-bar">
      <div className="prompt-shell">
        <input
          type="text"
          placeholder={isLoading ? 'AI is thinking...' : 'Ask PixelForge to edit...'}
          className="prompt-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isLoading}
          name="prompt"
          aria-label="Prompt"
        />
        <button
          type="submit"
          aria-label="Send prompt"
          disabled={isLoading || !prompt.trim()}
          className="prompt-send"
        >
          <Send size={18} />
        </button>
      </div>
    </form>
  );
};

export default PromptInput;
