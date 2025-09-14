import React, { useState, useCallback, useEffect } from 'react';
import type { GeneratedFile } from '../types';
import { ReactIcon } from './icons/ReactIcon';
import { NodeIcon } from './icons/NodeIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { FileTreeView } from './FileTreeView';
import { CloseIcon } from './icons/CloseIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';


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
  const [openFileIndices, setOpenFileIndices] = useState<number[]>([0]);
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [envCopied, setEnvCopied] = useState(false);
  const [isNextStepsOpen, setIsNextStepsOpen] = useState(true);

  const activeFile = files[activeFileIndex];

  useEffect(() => {
    if (window.Prism) {
      const timer = setTimeout(() => {
        window.Prism.highlightAll();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [activeFile]);
  
  const handleFileSelect = (fileIndex: number) => {
    if (!openFileIndices.includes(fileIndex)) {
      setOpenFileIndices([...openFileIndices, fileIndex]);
    }
    setActiveFileIndex(fileIndex);
  };

  const handleCloseTab = (e: React.MouseEvent, indexToClose: number) => {
    e.stopPropagation();
    const newOpenFileIndices = openFileIndices.filter(i => i !== indexToClose);
    
    if (activeFileIndex === indexToClose) {
      const closingTabIndex = openFileIndices.indexOf(indexToClose);
      const newActiveIndex = closingTabIndex > 0 
        ? openFileIndices[closingTabIndex - 1]
        : newOpenFileIndices[0] ?? -1;
      setActiveFileIndex(newActiveIndex);
    }
    
    setOpenFileIndices(newOpenFileIndices);
    if(newOpenFileIndices.length === 0) {
        setActiveFileIndex(-1);
    }
  };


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
  
  const envContent = `REACT_APP_API_BASE_URL="https://us-central1-your-project-id.cloudfunctions.net/main/api"`;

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
      
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg shadow-lg mb-8 backdrop-blur-sm overflow-hidden">
        <button 
          className="w-full flex justify-between items-center p-4"
          onClick={() => setIsNextStepsOpen(!isNextStepsOpen)}
          aria-expanded={isNextStepsOpen}
        >
          <h2 className="text-xl font-bold text-gray-100 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Next Steps: Setup Your Environment
          </h2>
          <ChevronDownIcon className={`h-5 w-5 text-gray-400 transition-transform ${isNextStepsOpen ? 'rotate-180' : ''}`} />
        </button>
        {isNextStepsOpen && (
          <div className="px-6 pb-6">
            <p className="text-gray-400 mb-4">
                For your React frontend to communicate with your new Firebase Functions backend, you need to provide it with the function's URL.
            </p>
            <ol className="list-decimal list-inside text-gray-400 space-y-2 mb-4 pl-2">
                <li>Deploy your Firebase functions by running the generated <code>deploy.sh</code> script or by running <code>firebase deploy --only functions</code>.</li>
                <li>After deployment, Firebase will provide you with a "Function URL". It will look something like: <code className="text-xs bg-gray-700 p-1 rounded">https://us-central1-your-project-id.cloudfunctions.net/main/api</code>.</li>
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
                  aria-label="Copy environment variable string"
                >
                    {envCopied ? (
                        <span className="text-xs px-2">Copied!</span>
                    ) : (
                        <ClipboardIcon className="h-5 w-5" />
                    )}
                </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl overflow-hidden flex min-h-[65vh]">
        <aside className="w-64 bg-gray-900/40 p-2 overflow-y-auto border-r border-gray-700 hidden sm:block">
            <h3 className="text-sm font-semibold text-gray-400 px-2 mb-2">Generated Files</h3>
            <FileTreeView 
                files={files}
                activeFileIndex={activeFileIndex}
                onFileSelect={handleFileSelect}
            />
        </aside>
        
        <main className="flex-1 flex flex-col bg-gray-900/50">
           <div className="flex items-center border-b border-gray-700 bg-gray-900/70">
                {openFileIndices.map((fileIndex) => {
                    const file = files[fileIndex];
                    const isActive = fileIndex === activeFileIndex;
                    return (
                        <button
                            key={file.fileName}
                            onClick={() => setActiveFileIndex(fileIndex)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm border-r border-gray-700 ${
                                isActive ? 'bg-gray-800/80 text-white' : 'text-gray-400 hover:bg-gray-700/50'
                            }`}
                        >
                            <LanguageIcon language={file.language} className="h-4 w-4" />
                            <span>{file.fileName.split('/').pop()}</span>
                            <div 
                                onClick={(e) => handleCloseTab(e, fileIndex)}
                                className="p-0.5 rounded-full hover:bg-gray-600"
                                aria-label={`Close ${file.fileName} tab`}
                            >
                                <CloseIcon className="h-3.5 w-3.5" />
                            </div>
                        </button>
                    );
                })}
            </div>

            {activeFile ? (
                <>
                    <div className="flex justify-between items-center p-2 bg-gray-800/80 border-b border-gray-700">
                        <div className="text-sm text-gray-400 px-2">{activeFile.fileName}</div>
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
                    <div className="flex-grow overflow-auto">
                        <pre className="h-full">
                            <code className={`language-${getPrismLanguage(activeFile.language)} p-4 block`}>
                                {activeFile.code}
                            </code>
                        </pre>
                    </div>
                </>
            ) : (
                <div className="flex-grow flex items-center justify-center text-gray-500">
                    <p>Select a file to view its code</p>
                </div>
            )}
        </main>
      </div>
    </div>
  );
};