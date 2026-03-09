'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';

export default function Sidebar({ currentThreadId, userId }) {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadThreads();
  }, []);

  const loadThreads = async () => {
    try {
      const response = await fetch('/api/threads');
      if (response.ok) {
        const data = await response.json();
        setThreads(data);
      }
    } catch (error) {
      console.error('Error loading threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    router.push('/chat/new');
    router.refresh();
  };

  const handleThreadClick = (threadId) => {
    router.push(`/chat/${threadId}`);
  };

  const handleDeleteThread = async (threadId, e) => {
    e.stopPropagation();
    if (!confirm('Delete this chat?')) return;

    try {
      const response = await fetch(`/api/threads?id=${threadId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setThreads(threads.filter(t => t.id !== threadId));
        if (currentThreadId === threadId) {
          router.push('/chat/new');
        }
      }
    } catch (error) {
      console.error('Error deleting thread:', error);
    }
  };

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={handleNewChat}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
        >
          + New Chat
        </button>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="text-gray-400 text-sm p-4">Loading chats...</div>
        ) : threads.length === 0 ? (
          <div className="text-gray-400 text-sm p-4">No chats yet</div>
        ) : (
          threads.map((thread) => (
            <div
              key={thread.id}
              onClick={() => handleThreadClick(thread.id)}
              className={`group flex items-center justify-between p-3 mb-1 rounded-lg cursor-pointer transition-colors ${
                currentThreadId === thread.id
                  ? 'bg-gray-700'
                  : 'hover:bg-gray-800'
              }`}
            >
              <div className="flex-1 truncate">
                <div className="text-sm truncate">{thread.title}</div>
                <div className="text-xs text-gray-400">
                  {new Date(thread.updated_at).toLocaleDateString()}
                </div>
              </div>
              <button
                onClick={(e) => handleDeleteThread(thread.id, e)}
                className="opacity-0 group-hover:opacity-100 ml-2 text-gray-400 hover:text-red-400 transition-opacity"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3">
          <UserButton afterSignOutUrl="/sign-in" />
          <span className="text-sm">Account</span>
        </div>
      </div>
    </div>
  );
}
