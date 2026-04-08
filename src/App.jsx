import { useState, useCallback } from 'react';
import BootSequence from './components/BootSequence';
import Rolodex from './components/Rolodex';
import MDRInterface from './components/MDRInterface';
import './App.css';

function App() {
  const [phase, setPhase] = useState('boot'); // boot, rolodex, refining
  const [typedName, setTypedName] = useState('');
  const [selectedFile, setSelectedFile] = useState('');

  const handleBootComplete = useCallback((name) => {
    setTypedName(name);
    setPhase('rolodex');
  }, []);

  const handleFileSelect = useCallback((file) => {
    setSelectedFile(file);
    setPhase('refining');
  }, []);

  return (
    <div className="app">
      {phase === 'boot' && (
        <BootSequence onComplete={handleBootComplete} />
      )}
      {phase === 'rolodex' && (
        <Rolodex typedName={typedName} onSelectFile={handleFileSelect} />
      )}
      {phase === 'refining' && (
        <MDRInterface fileName={selectedFile} />
      )}
    </div>
  );
}

export default App;
