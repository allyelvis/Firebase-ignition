import React, { useState } from 'react';

interface SchemaInputProps {
  onGenerate: (description: string) => void;
}

export const SchemaInput: React.FC<SchemaInputProps> = ({ onGenerate }) => {
  const [description, setDescription] = useState('');

  const examples = [
    "A simple todo app with tasks that have a title and a completed status.",
    "A blog with posts (title, content, author) and comments (text, author).",
    "A recipe book where each recipe has a title, ingredients, and instructions.",
    "A basic contact list with name, email, and phone number for each contact.",
    "A workout tracker for logging exercises, sets, reps, and weight.",
    "An e-commerce site with products (name, price, description) and customer orders.",
  ];

  const handleExampleClick = (example: string) => {
    setDescription(example);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim()) {
      onGenerate(description);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <form onSubmit={handleSubmit}>
        <label htmlFor="schema-description" className="block text-lg font-medium text-gray-300 mb-2">
          Application Description
        </label>
        <textarea
          id="schema-description"
          rows={6}
          className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-500"
          placeholder="e.g., A simple note-taking app with notes that have a title and content."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="mt-4">
          <p className="text-sm text-gray-400 mb-2">Or try an example:</p>
          <div className="flex flex-wrap gap-2">
            {examples.map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleExampleClick(ex)}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-full text-xs text-gray-300 transition"
              >
                {`${ex.split(' ').slice(0, 2).join(' ')}...`}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={!description.trim()}
            className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-md shadow-lg hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          >
            Ignite Code
          </button>
        </div>
      </form>
    </div>
  );
};