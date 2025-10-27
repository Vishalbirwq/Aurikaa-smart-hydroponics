import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { SendIcon } from './icons/Icons';

interface ChatbotProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const Chatbot: React.FC<ChatbotProps> = ({ history, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const examplePrompts = [
    "What plants grow well in my area?",
    "Is my water level too low?",
    "What should I do if my TDS is high?",
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleExamplePrompt = (prompt: string) => {
    if (!isLoading) {
        onSendMessage(prompt);
    }
  };

  return (
    <div className="flex flex-col h-[60vh]">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></div>
        <h2 className="text-xl font-bold text-slate-800">AURIKAA AI GrowBuddy</h2>
      </div>

      <div className="flex-grow overflow-y-auto pr-4 space-y-4 mb-4">
        {history.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">A</div>
            )}
            <div className={`p-3 rounded-2xl max-w-md ${msg.role === 'user' ? 'bg-sky-500 text-white rounded-br-none' : 'bg-slate-100 text-slate-700 rounded-bl-none'}`}>
              <p className="text-sm leading-relaxed">{msg.content}</p>
            </div>
             {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">U</div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">A</div>
            <div className="p-3 rounded-2xl bg-slate-100 text-slate-700 rounded-bl-none">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      
      {history.length <= 1 && (
         <div className="mb-2 grid grid-cols-1 md:grid-cols-3 gap-2">
            {examplePrompts.map((prompt, i) => (
                <button 
                    key={i} 
                    onClick={() => handleExamplePrompt(prompt)}
                    className="text-xs text-left p-2 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors text-slate-600"
                    disabled={isLoading}
                >
                    {prompt}
                </button>
            ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your plants..."
          className="w-full pl-4 pr-12 py-3 text-sm border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 rounded-full"
          disabled={isLoading}
        />
        <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-slate-300 transition-colors" disabled={isLoading || !input.trim()}>
          <SendIcon />
        </button>
      </form>
    </div>
  );
};

export default Chatbot;