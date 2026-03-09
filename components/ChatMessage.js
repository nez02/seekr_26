'use client';

import MarkdownRenderer from './MarkdownRenderer';

export default function ChatMessage({ message, isStreaming }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-4 p-6 ${isUser ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-900'}`}>
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-blue-600' : 'bg-green-600'
        }`}>
          <span className="text-white text-sm font-medium">
            {isUser ? 'U' : 'AI'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="font-medium text-sm mb-1 text-gray-900 dark:text-gray-100">
          {isUser ? 'You' : 'Assistant'}
        </div>
        <div className="text-gray-800 dark:text-gray-200">
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-gray-400 animate-pulse"></span>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isUser && !isStreaming && (
        <div className="flex gap-2">
          <button
            onClick={() => navigator.clipboard.writeText(message.content)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Copy"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
