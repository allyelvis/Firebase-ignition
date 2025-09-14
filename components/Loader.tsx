
import React from 'react';

const messages = [
    "Warming up the AI engine...",
    "Analyzing your application description...",
    "Generating Firebase backend functions...",
    "Crafting the React frontend components...",
    "Assembling the code files into a project...",
    "Applying modern styling with Tailwind CSS...",
    "Finalizing the application architecture...",
];

export const Loader: React.FC = () => {
    const [message, setMessage] = React.useState(messages[0]);

    React.useEffect(() => {
        const intervalId = setInterval(() => {
            setMessage(prevMessage => {
                const currentIndex = messages.indexOf(prevMessage);
                const nextIndex = (currentIndex + 1) % messages.length;
                return messages[nextIndex];
            });
        }, 2500);

        return () => clearInterval(intervalId);
    }, []);


  return (
    <div className="flex flex-col items-center justify-center h-64" role="status" aria-live="polite">
        <svg width="80" height="80" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" strokeWidth="1.5">
            <path d="M6 8L2 12L6 16" className="stroke-current text-indigo-400 opacity-75 animate-draw" style={{ animationDelay: '0s' }} />
            <path d="M18 8L22 12L18 16" className="stroke-current text-indigo-400 opacity-75 animate-draw" style={{ animationDelay: '0.2s' }} />
            <path d="M14.5 4L9.5 20" className="stroke-current text-gray-500 animate-draw" style={{ animationDelay: '0.4s' }}/>
        </svg>
      <p className="mt-4 text-lg text-gray-300 transition-opacity duration-500">{message}</p>
    </div>
  );
};
