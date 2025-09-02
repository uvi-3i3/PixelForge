import React from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import PromptInput from './components/PromptInput';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <div className="main-content">
        <Sidebar />
        <div className="content-area">
          <Canvas />
          <PromptInput />
        </div>
      </div>
    </div>
  );
}

export default App;