
import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { ChatMessage } from '../types';
import { SendIcon, LogoIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatbotScreenProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-[var(--color-accent)] rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
        <div className="w-2 h-2 bg-[var(--color-accent)] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-[var(--color-accent)] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
    </div>
);

export const ChatbotScreen: React.FC<ChatbotScreenProps> = ({ messages, onSendMessage, isLoading }) => {
    const { t } = useLanguage();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages, isLoading]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto bg-[var(--color-secondary)] rounded-lg shadow-lg">
            <div className="p-4 border-b border-[var(--color-border)]">
                 <h2 className="text-xl font-bold text-[var(--color-text-primary)] text-center">{t('ai_assistant')}</h2>
            </div>

            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'bot' && <LogoIcon className="w-8 h-8 text-[var(--color-accent)] self-start" />}
                        <div className={`max-w-md p-3 rounded-lg ${msg.sender === 'user' ? 'bg-[var(--color-accent-secondary)] text-white rounded-br-none' : 'bg-[var(--color-tertiary)] text-[var(--color-text-primary)] rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                            {msg.sources && msg.sources.length > 0 && (
                                <div className="mt-3 pt-2 border-t border-gray-600">
                                    <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-1">{t('sources')}:</h4>
                                    <ul className="space-y-1">
                                        {msg.sources.map((source, index) => (
                                            <li key={index}>
                                                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--color-accent)] hover:underline">
                                                    {source.title}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex items-end gap-2 justify-start">
                         <LogoIcon className="w-8 h-8 text-[var(--color-accent)]" />
                         <div className="max-w-md p-3 rounded-lg bg-[var(--color-tertiary)] rounded-bl-none">
                            <TypingIndicator />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-[var(--color-border)]">
                <form onSubmit={handleSubmit} className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={t('ask_anything_placeholder')}
                        className="flex-1 bg-[var(--color-tertiary)] border border-[var(--color-border)] rounded-full py-2 px-4 text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="bg-[var(--color-accent)] text-[var(--color-text-inverted)] rounded-full p-3 hover:bg-[var(--color-accent-hover)] transition duration-300 disabled:bg-[var(--color-tertiary)] disabled:text-[var(--color-text-secondary)]"
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};
