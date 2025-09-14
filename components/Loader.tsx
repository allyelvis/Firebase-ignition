
import React from 'react';

const messages = [
    "Warming up the AI engine...",
    "Analyzing your schema description...",
    "Generating backend functions...",
    "Crafting the React frontend...",
    "Assembling the code files...",
    "Finalizing the architecture...",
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
        }, 3000);

        return () => clearInterval(intervalId);
    }, []);


  return (
    <div className="flex flex-col items-center justify-center h-64">
      <div className="w-16 h-16 border-4 border-t-4 border-gray-600 border-t-indigo-500 rounded-full animate-spin"></div>
      <p className="mt-4 text-lg text-gray-300 transition-opacity duration-500">{message}</p>
    </div>
  );
};
