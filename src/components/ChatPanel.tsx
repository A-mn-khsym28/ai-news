'use client';

import { useState } from 'react';
import { useChat, Message } from 'ai/react';

interface ChatPanelProps {
  articleId: string;
  articleText: string;
}

export default function ChatPanel({ articleId, articleText }: ChatPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  // We use Vercel AI SDK's useChat to handle the streaming UI
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
    body: { articleId, articleText },
  });

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-[var(--surface-dark)] text-white px-6 py-3 rounded-full shadow-xl hover:bg-gray-800 transition-colors uppercase tracking-widest text-xs font-semibold flex items-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        Discuss Story
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-white border border-[var(--border)] shadow-2xl rounded-t-lg rounded-bl-lg flex flex-col h-[500px] max-h-[80vh] z-50 overflow-hidden">
      {/* Header */}
      <div className="bg-[var(--surface-dark)] text-white px-4 py-3 flex justify-between items-center shrink-0">
        <h3 className="font-serif font-bold text-sm">Context Assistant</h3>
        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white pb-1">
          &times;
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--bg-primary)]">
        {messages.length === 0 && (
          <div className="text-sm text-gray-400 text-center mt-12 font-sans italic p-4">
            Ask for historical context, definitions, or implications regarding this story.
          </div>
        )}
        {messages.map((m: Message) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded px-4 py-2 text-sm ${
              m.role === 'user' 
                ? 'bg-[var(--surface-dark)] text-white rounded-br-none' 
                : 'bg-white border border-[var(--border)] text-[var(--text-primary)] rounded-bl-none shadow-sm'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-[var(--border)] rounded px-3 py-1 shadow-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[var(--border)] flex gap-2 shrink-0">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask a question..."
          className="flex-1 px-3 py-2 text-sm border border-[var(--border)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
        <button 
          type="submit" 
          disabled={isLoading || !input.trim()}
          className="bg-[var(--surface-dark)] text-white px-4 py-2 text-sm uppercase font-semibold disabled:opacity-50 hover:bg-gray-800 transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
