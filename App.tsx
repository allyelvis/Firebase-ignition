import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { SchemaInput } from './components/SchemaInput';
import { GeneratedCodeView } from './components/GeneratedCodeView';
import { Loader } from './components/Loader';
import { generateCode } from './services/geminiService';
import type { GeneratedFile } from './types';
import { AppState } from './types';
import { MOCK_CODE } from './constants';
import { ApiKeyInput } from './components/ApiKeyInput';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(() => localStorage.getItem('gemini_api_key'));
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSetApiKey = (key: string) => {
    localStorage.setItem('gemini_api_key', key);
    setApiKey(key);
  };

  const handleGenerate = useCallback(async (description: string) => {
    if (!apiKey) {
      setError("API Key is not set. This should not happen.");
      setAppState(AppState.ERROR);
      return;
    }
    setAppState(AppState.LOADING);
    setError(null);
    try {
      if(description.trim().toLowerCase() === 'use mock') {
          setGeneratedFiles(MOCK_CODE);
      } else {
          const files = await generateCode(description, apiKey);
          setGeneratedFiles(files);
      }
      setAppState(AppState.CODE_READY);
    } catch (err) {
      console.error(err);
      setError('Failed to generate code. Please check your API key and try again.');
      setAppState(AppState.ERROR);
    }
  }, [apiKey]);

  const handleReset = useCallback(() => {
    setAppState(AppState.INITIAL);
    setGeneratedFiles([]);
    setError(null);
  }, []);

  const handleClearApiKey = () => {
    localStorage.removeItem('gemini_api_key');
    setApiKey(null);
    handleReset();
  };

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
          <div className="text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md font-semibold transition-colors"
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
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8 relative">
      <div className="w-full max-w-7xl mx-auto">
        {apiKey && (
          <div className="absolute top-4 right-4 z-10">
            <button
              onClick={handleClearApiKey}
              className="px-4 py-2 text-xs bg-gray-700 hover:bg-gray-600 rounded-md font-semibold transition-colors"
            >
              Change API Key
            </button>
          </div>
        )}
        <Header />
        <main className="mt-8">
          {!apiKey ? (
            <ApiKeyInput onSetApiKey={handleSetApiKey} />
          ) : (
            renderContent()
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
