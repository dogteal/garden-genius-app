
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from './types';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import ImageUploader from './components/ImageUploader';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const chatRef = useRef<Chat | null>(null);

  const initializeChat = useCallback(() => {
    if (!process.env.API_KEY) {
      console.error("API_KEY environment variable not set.");
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        content: "Error: API key is not configured. Please set up your API key to use the application."
      };
      setMessages([errorMessage]);
      return;
    }
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      chatRef.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: 'You are Garden Genius, a friendly and expert gardening assistant. Your responses should be helpful, encouraging, and easy to understand for gardeners of all levels. Use Markdown for formatting when it improves readability.',
        },
      });
  
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        content: "Welcome to Garden Genius! 🌿\n\nI can help you with all your gardening questions. You can also upload a photo of a plant, and I'll identify it and provide care instructions.",
      };
      setMessages([welcomeMessage]);
    } catch (error) {
      console.error("Failed to initialize Gemini:", error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'model',
        content: "Sorry, I couldn't connect to the AI service. Please check your setup and try again."
      };
      setMessages([errorMessage]);
    }
  }, []);

  useEffect(() => {
    initializeChat();
  }, [initializeChat]);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setUploadedImage({ data: base64String, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim() && !uploadedImage) return;
    setIsLoading(true);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userInput,
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      if (uploadedImage) {
        if (!process.env.API_KEY) throw new Error("API_KEY not set");
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const imagePart = {
          inlineData: {
            mimeType: uploadedImage.mimeType,
            data: uploadedImage.data,
          },
        };

        const analysisPrompt = `You are Garden Genius, a friendly and expert gardening assistant specializing in plant identification and health diagnostics. Analyze the user's uploaded image and their accompanying text.

1.  **If the user is asking to identify the plant:** Provide its common and scientific names. Then, give detailed care instructions covering watering, sunlight, soil, fertilizer, and common pests or diseases.
2.  **If the user is asking about a potential problem (disease, pest, or other issue):**
    *   First, identify the plant if possible.
    *   Then, diagnose the issue based on the visual evidence in the photo and the user's description.
    *   Provide a clear explanation of the problem (e.g., "powdery mildew," "spider mite infestation").
    *   Offer detailed, actionable treatment instructions. Include both organic and chemical options where appropriate.
    *   Suggest preventative measures to avoid future occurrences.
3.  **If the user's query is ambiguous:** Use your best judgment. Prioritize answering their direct question, but provide general identification and care information if it seems helpful.

Always format your response in clear, easy-to-read Markdown for maximum clarity.

The user's input is: "${userInput || 'Please analyze this image.'}"`;
        
        const textPart = { text: analysisPrompt };

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts: [imagePart, textPart] },
        });

        const modelResponse: ChatMessage = {
          id: `model-${Date.now()}`,
          role: 'model',
          content: response.text,
        };
        setMessages(prev => [...prev, modelResponse]);
        setUploadedImage(null);
      } else {
        if (!chatRef.current) {
          throw new Error("Chat is not initialized.");
        }
        const result = await chatRef.current.sendMessage(userInput);
        const modelResponse: ChatMessage = {
          id: `model-${Date.now()}`,
          role: 'model',
          content: result.text,
        };
        setMessages(prev => [...prev, modelResponse]);
      }
    } catch (error) {
      console.error("Error communicating with Gemini:", error);
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'model',
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen font-sans bg-green-50/50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <Header />
      <div className="flex-1 overflow-hidden flex flex-col">
        <ChatWindow messages={messages} isLoading={isLoading} />
      </div>
      <div className="p-2 md:p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <ImageUploader 
          uploadedImage={uploadedImage} 
          onImageUpload={handleImageUpload} 
          onClearImage={() => setUploadedImage(null)}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default App;
