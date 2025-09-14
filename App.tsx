import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { SchemaInput } from './components/SchemaInput';
import { GeneratedCodeView } from './components/GeneratedCodeView';
import { Loader } from './components/Loader';
import { generateCode } from './services/geminiService';
import type { GeneratedFile } from './types';
import { AppState } from './types';
import { MOCK_CODE } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (description: string) => {
    setAppState(AppState.LOADING);
    setError(null);
    try {
      if(description.trim().toLowerCase() === 'use mock') {
          setGeneratedFiles(MOCK_CODE);
      } else {
          const files = await generateCode(description);
          setGeneratedFiles(files);
      }
      setAppState(AppState.CODE_READY);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate code. Please check the console for details. Error: ${errorMessage}`);
      setAppState(AppState.ERROR);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.INITIAL);
    setGeneratedFiles([]);
    setError(null);
  }, []);


  const renderContent = () => {
    switch (appState) {
      case AppState.INITIAL:
        return <SchemaInput onGenerate={handleGenerate} />;
      case AppState.LOADING:
        return <Loader />;
      case AppState.CODE_READY:
        return <GeneratedCodeView files={generatedFiles} onReset={handleReset} />;
      case AppState.ERROR:
        return (
          <div className="text-center bg-red-900/20 border border-red-500/30 rounded-lg p-6 max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-red-300 mb-2">Generation Failed</h3>
            <p className="text-red-300/80 mb-6">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
            >
              Try Again
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-grid-gray-700/[0.05]"></div>
      <div className="w-full max-w-7xl mx-auto z-10">
        <Header />
        <main className="mt-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;