import React, { useState, useCallback, useEffect } from 'react';
import type { GeneratedFile } from '../types';
import { ReactIcon } from './icons/ReactIcon';
import { NodeIcon } from './icons/NodeIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { FileTreeView } from './FileTreeView';

interface GeneratedCodeViewProps {
  files: GeneratedFile[];
  onReset: () => void;
}

declare global {
  interface Window {
    Prism: {
      highlightAll: () => void;
    };
  }
}

const LanguageIcon: React.FC<{ language: string; className: string }> = ({ language, className }) => {
  switch (language) {
    case 'typescript':
    case 'json':
      return <ReactIcon className={className} />;
    case 'javascript':
    case 'shell':
      return <NodeIcon className={className} />;
    default:
      return <div className={`w-4 h-4 rounded-sm bg-gray-500 ${className}`} />;
  }
};

export const GeneratedCodeView: React.FC<GeneratedCodeViewProps> = ({ files, onReset }) => {
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [envCopied, setEnvCopied] = useState(false);

  const activeFile = files[activeFileIndex] || files[0];

  useEffect(() => {
    if (window.Prism) {
      const timer = setTimeout(() => {
        window.Prism.highlightAll();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [activeFile]);

  const handleCopy = useCallback(() => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [activeFile]);

  const handleDownload = useCallback((file: GeneratedFile) => {
    const blob = new Blob([file.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.fileName.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);
  
  const envContent = `REACT_APP_API_BASE_URL="https://us-central1-your-project-id.cloudfunctions.net/api"`;

  const handleCopyEnv = useCallback(() => {
    navigator.clipboard.writeText(envContent).then(() => {
      setEnvCopied(true);
      setTimeout(() => setEnvCopied(false), 2000);
    });
  }, [envContent]);

  const getPrismLanguage = (language: GeneratedFile['language']): string => {
    return language === 'shell' ? 'bash' : language;
  };

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in">
        <div className="flex justify-center mb-6">
            <button
                onClick={onReset}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-md font-semibold transition-colors"
            >
                Start Over
            </button>
      </div>
      
      <div className="bg-gray-800/70 border border-gray-700 rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-100 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Next Steps: Setup Your Environment
        </h2>
        <p className="text-gray-400 mb-4">
            For your React frontend to communicate with your new Firebase Functions backend, you need to provide it with the function's URL.
        </p>
        <ol className="list-decimal list-inside text-gray-400 space-y-2 mb-4 pl-2">
            <li>Deploy your Firebase functions by running the generated <code>deploy.sh</code> script or by running <code>firebase deploy --only functions</code>.</li>
            <li>After deployment, Firebase will provide you with a "Function URL". It will look something like: <code className="text-xs bg-gray-700 p-1 rounded">https://us-central1-your-project-id.cloudfunctions.net/api</code>.</li>
            <li>In your React app's root directory, create a new file named <code className="text-xs bg-gray-700 p-1 rounded">.env.local</code>.</li>
            <li>Copy the following content into it, replacing the placeholder with your actual Function URL.</li>
        </ol>
        <div className="bg-gray-900 rounded-md p-4 relative">
            <pre className="text-green-300 text-sm overflow-x-auto">
                <code>{envContent}</code>
            </pre>
            <button
              onClick={handleCopyEnv}
              className="absolute top-3 right-3 p-2 bg-gray-700/50 rounded-md hover:bg-gray-600 transition-colors text-gray-300"
              title="Copy environment variables"
            >
                {envCopied ? (
                    <span className="text-xs px-2">Copied!</span>
                ) : (
                    <ClipboardIcon className="h-5 w-5" />
                )}
            </button>
        </div>
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden flex min-h-[65vh]">
        <aside className="w-64 bg-gray-900/40 p-2 overflow-y-auto border-r border-gray-700">
            <h3 className="text-sm font-semibold text-gray-400 px-2 mb-2">Generated Files</h3>
            <FileTreeView 
                files={files}
                activeFileIndex={activeFileIndex}
                onFileSelect={setActiveFileIndex}
            />
        </aside>
        
        <main className="flex-1 flex flex-col">
            {activeFile && (
                <>
                    <div className="flex justify-between items-center p-3 bg-gray-900/70 border-b border-gray-700">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                            <LanguageIcon language={activeFile.language} className="h-4 w-4" />
                            <span>{activeFile.fileName}</span>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleCopy}
                                className="p-2 bg-gray-700/50 rounded-md hover:bg-gray-600 transition-colors text-gray-300"
                                title="Copy code"
                            >
                                {copied ? (
                                    <span className="text-xs px-2">Copied!</span>
                                ) : (
                                    <ClipboardIcon className="h-5 w-5" />
                                )}
                            </button>
                            <button
                                onClick={() => handleDownload(activeFile)}
                                className="p-2 bg-gray-700/50 rounded-md hover:bg-gray-600 transition-colors text-gray-300"
                                title="Download file"
                            >
                                <DownloadIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                    <div className="flex-grow bg-gray-900/50 overflow-auto">
                        <pre key={activeFile.fileName} className="p-4 h-full">
                            <code className={`language-${getPrismLanguage(activeFile.language)}`}>
                                {activeFile.code}
                            </code>
                        </pre>
                    </div>
                </>
            )}
        </main>
      </div>
    </div>
  );
};
