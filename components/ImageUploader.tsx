
import React, { useState, useRef } from 'react';
import { CameraIcon, PaperclipIcon, SendIcon, XCircleIcon } from './Icons';

interface ImageUploaderProps {
  uploadedImage: { data: string; mimeType: string } | null;
  onImageUpload: (file: File) => void;
  onClearImage: () => void;
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ uploadedImage, onImageUpload, onClearImage, onSendMessage, isLoading }) => {
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageUpload(event.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || (!inputText.trim() && !uploadedImage)) return;
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {uploadedImage && (
        <div className="mb-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg relative w-32 h-32">
          <img
            src={`data:${uploadedImage.mimeType};base64,${uploadedImage.data}`}
            alt="Upload preview"
            className="w-full h-full object-cover rounded-md"
          />
          <button
            onClick={onClearImage}
            className="absolute -top-2 -right-2 bg-gray-700 dark:bg-gray-200 text-white dark:text-black rounded-full p-0.5 hover:scale-110 transition-transform"
            aria-label="Clear image"
          >
            <XCircleIcon className="w-6 h-6" />
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <button
          type="button"
          onClick={handleButtonClick}
          disabled={isLoading}
          className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          aria-label="Attach image"
        >
          <PaperclipIcon className="w-6 h-6" />
        </button>
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={uploadedImage ? "Identify this plant or ask about a problem..." : "Ask a gardening question..."}
            disabled={isLoading}
            className="w-full py-3 pl-4 pr-12 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500 bg-gray-50 dark:bg-gray-700 transition-shadow"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                handleSubmit(e);
              }
            }}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || (!inputText.trim() && !uploadedImage)}
          className="p-3 bg-green-500 text-white rounded-full hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300 dark:disabled:bg-green-800 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          aria-label="Send message"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};

export default ImageUploader;
