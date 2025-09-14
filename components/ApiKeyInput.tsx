import React, { useState } from 'react';

interface ApiKeyInputProps {
  onSetApiKey: (key: string) => void;
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ onSetApiKey }) => {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      onSetApiKey(key.trim());
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-gray-800/50 rounded-lg p-6 border border-gray-700 animate-fade-in">
      <form onSubmit={handleSubmit}>
        <h2 className="text-xl font-bold text-gray-100 mb-4">Enter Your Gemini API Key</h2>
        <p className="text-gray-400 mb-4">
          To generate code, you need a Google Gemini API key. You can get one from{' '}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">
            Google AI Studio
          </a>.
        </p>
        <label htmlFor="api-key" className="sr-only">
          Gemini API Key
        </label>
        <input
          id="api-key"
          type="password"
          className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500"
          placeholder="Enter your API key..."
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={!key.trim()}
            className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-lg hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            Save & Continue
          </button>
        </div>
      </form>
    </div>
  );
};
