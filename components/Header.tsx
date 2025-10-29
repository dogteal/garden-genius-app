import React from 'react';
import { SproutIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="flex items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 mr-3 shrink-0">
        <SproutIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
      </div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white tracking-tight">
        Garden Genius
      </h1>
    </header>
  );
};

export default Header;