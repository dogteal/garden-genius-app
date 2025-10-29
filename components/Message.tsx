
import React from 'react';
import { ChatMessage } from '../types';
import { UserIcon, BotIcon } from './Icons';

interface MessageProps {
  message: ChatMessage;
}

// A simple markdown to JSX parser
const parseMarkdown = (text: string) => {
  const lines = text.split('\n');
  return lines.map((line, index) => {
    if (line.startsWith('* ')) {
      return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
    }
    if (line.startsWith('- ')) {
       return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
    }
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={index} className="mb-2 last:mb-0">
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i}>{part.slice(2, -2)}</strong>
          ) : (
            part
          )
        )}
      </p>
    );
  });
};

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUserModel = message.role === 'model';

  const containerClasses = `flex items-start gap-3 ${
    isUserModel ? 'justify-start' : 'justify-end'
  }`;
  
  const bubbleClasses = `max-w-xl p-4 rounded-2xl shadow-md ${
    isUserModel
      ? 'bg-white dark:bg-gray-700 rounded-tl-none'
      : 'bg-green-500 text-white rounded-br-none'
  }`;

  const iconClasses = `h-8 w-8 rounded-full flex-shrink-0 ${
    isUserModel ? 'bg-gray-200 dark:bg-gray-600 text-green-500' : 'bg-green-600 text-white'
  }`;

  const Icon = isUserModel ? BotIcon : UserIcon;
  
  return (
    <div className={containerClasses}>
      {isUserModel && (
        <div className={iconClasses}>
          <Icon className="h-5 w-5 m-auto" />
        </div>
      )}
      <div className={bubbleClasses}>
        <div className="prose prose-sm dark:prose-invert max-w-none">
           {parseMarkdown(message.content)}
        </div>
      </div>
       {!isUserModel && (
        <div className={iconClasses}>
          <Icon className="h-5 w-5 m-auto" />
        </div>
      )}
    </div>
  );
};

export default Message;
