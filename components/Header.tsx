
import React from 'react';
import { FirebaseIcon } from './icons/FirebaseIcon';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <div className="flex justify-center items-center gap-4 mb-4">
        <FirebaseIcon className="h-12 w-12 text-yellow-500" />
        <h1 
          className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-transparent bg-clip-text"
          style={{ textShadow: '0 0 15px rgba(245, 158, 11, 0.3)' }}
        >
          Firebase Ignition
        </h1>
      </div>
      <p className="max-w-2xl mx-auto text-lg text-gray-400">
        Describe your application in plain English. We'll generate the Firebase backend and React frontend for you.
      </p>
    </header>
  );
};
