'use client';

import { Recycle } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

type ChatMessage = {
  role: 'user' | 'model';
  text: string;
};

function AiFace() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" className="ai-face h-11 w-11">
      <circle cx="32" cy="8" r="4" />
      <path d="M32 12v6" strokeLinecap="round" />
      <path d="M14 26a18 14 0 0 1 36 0" strokeLinecap="round" />
      <rect x="16" y="24" width="32" height="22" rx="11" />
      <path d="M10 30a6 8 0 0 0 0 12" strokeLinecap="round" />
      <path d="M54 30a6 8 0 0 1 0 12" strokeLinecap="round" />
      <ellipse className="ai-eye" cx="26" cy="34" rx="2.4" ry="2.4" fill="currentColor" stroke="none" />
      <ellipse className="ai-eye" cx="38" cy="34" rx="2.4" ry="2.4" fill="currentColor" stroke="none" />
      <path d="M27 39a5 4 0 0 0 10 0z" fill="currentColor" stroke="none" />
      <path d="M14 42c2 6 8 10 16 10" strokeLinecap="round" />
      <circle cx="34" cy="54" r="4" />
    </svg>
  );
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Hello! I am your AI Waste Management Assistant. Ask me about waste collection or recycling.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
    });
  };

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();

    const message = input.trim();
    if (!message || isLoading) return;

    const history = messages.slice(1).slice(-10);
    setMessages((prev) => [...prev, { role: 'user', text: message }]);
    setInput('');
    setError('');
    setIsLoading(true);
    scrollToBottom();

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
      const response = await fetch(`${apiUrl}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
      });

      const result = await response.json();

      if (!response.ok || !result?.data?.reply) {
        throw new Error(result?.message || 'AI could not answer right now.');
      }

      setMessages((prev) => [...prev, { role: 'model', text: result.data.reply }]);
    } catch {
      setError('Sorry, the AI assistant could not answer. Please try again.');
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  };

  return (
    <div className="fixed bottom-10 right-6 z-50 flex flex-col items-end">
      <style>{`
        @keyframes ai-face-turn {
          0%, 100% { transform: rotate(-7deg); }
          50% { transform: rotate(7deg); }
        }
        @keyframes ai-eye-blink {
          0%, 88%, 100% { transform: scaleY(1); }
          92%, 96% { transform: scaleY(0.1); }
        }
        .ai-face {
          animation: ai-face-turn 2.6s ease-in-out infinite;
          transform-origin: 50% 60%;
        }
        .ai-eye {
          animation: ai-eye-blink 3.2s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
      `}</style>

      {isOpen && (
        <div className="mb-3 flex h-[440px] w-[330px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#10182e] shadow-2xl">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#10182e] to-[#c75b2a] px-4 py-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-orange-200">
              <Recycle className="size-5 text-[#e7c9ad]" />
            </div>
            <div>
              <p className="text-sm font-semibold">AI Waste Assistant</p>
              <p className="text-xs text-white/80">Ask about collection & recycling</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <p
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] rounded-2xl rounded-br-md bg-[#d96f3c] px-3 py-2 text-sm text-white'
                      : 'max-w-[85%] rounded-2xl rounded-bl-md bg-white/10 px-3 py-2 text-sm text-white'
                  }
                >
                  {msg.text}
                </p>
              </div>
            ))}
            {isLoading && <p className="text-xs text-white/60">AI is typing...</p>}
            {error && <p className="text-xs text-red-300">{error}</p>}
          </div>

          <form onSubmit={handleSend} className="flex gap-2 border-t border-white/10 p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about recycling..."
              className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:border-orange-400"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-full bg-[#d96f3c] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close AI chat' : 'Open AI chat'}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#e07a45] to-[#a8431d] text-white shadow-2xl ring-2 ring-white/25 transition hover:scale-105"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-8 w-8">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <AiFace />
        )}
      </button>
    </div>
  );
}