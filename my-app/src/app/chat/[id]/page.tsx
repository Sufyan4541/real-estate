'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { useRouter, useParams } from 'next/navigation';

interface Message {
  _id: string;
  sender: {
    _id: string;
    name: string;
    avatar?: { url: string };
  };
  content: {
    text?: string;
    file?: {
      url: string;
      filename: string;
      mimetype: string;
    };
  };
  type: string;
  createdAt: string;
  status: string;
}

interface Conversation {
  _id: string;
  property: {
    title: string;
    images: Array<{ url: string }>;
    price: number;
  };
  participants: Array<{
    user: {
      _id: string;
      name: string;
    };
  }>;
}

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const conversationId = params.id as string;
  const { socket, isConnected } = useSocket();
  
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Get current user ID
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) setCurrentUserId(userId);
  }, []);

  // Load conversation and messages
  useEffect(() => {
    if (!conversationId) return;

    const loadChat = async () => {
      try {
        const token = localStorage.getItem('token');

        // Load conversation details
        const convResponse = await fetch(
          `http://localhost:5000/api/chat/conversations/${conversationId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        const convData = await convResponse.json();
        setConversation(convData.data.conversation);

        // Load messages
        const msgResponse = await fetch(
          `http://localhost:5000/api/chat/conversations/${conversationId}/messages`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        const msgData = await msgResponse.json();
        setMessages(msgData.data.messages);

        setLoading(false);
      } catch (error) {
        console.error('Error loading chat:', error);
        setLoading(false);
      }
    };

    loadChat();
  }, [conversationId]);

  // Socket.IO event listeners
  useEffect(() => {
    if (!socket || !conversationId) return;

    // Join conversation room
    socket.emit('conversation:join', conversationId);

    // Listen for new messages
    socket.on('message:new', ({ message }: { message: Message }) => {
      if (message && typeof message === 'object' && 'conversation' in message) {
        const msg = message as any;
        if (msg.conversation === conversationId) {
          setMessages(prev => [...prev, message]);
          scrollToBottom();
        }
      }
    });

    // Listen for typing indicators
    socket.on('typing:start', ({ conversationId: typingConvId }: { conversationId: string }) => {
      if (typingConvId === conversationId) {
        setOtherUserTyping(true);
      }
    });

    socket.on('typing:stop', ({ conversationId: typingConvId }: { conversationId: string }) => {
      if (typingConvId === conversationId) {
        setOtherUserTyping(false);
      }
    });

    // Cleanup
    return () => {
      socket.emit('conversation:leave', conversationId);
      socket.off('message:new');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [socket, conversationId]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle typing indicator
  const handleTyping = () => {
    if (!socket) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing:start', { conversationId });
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing:stop', { conversationId });
    }, 2000);
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `http://localhost:5000/api/chat/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            text: newMessage,
            type: 'text'
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        setNewMessage('');
        // Message will be added via socket.IO listener
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Loading chat...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Chat Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <button 
          onClick={() => router.back()} 
          className="text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>
        {conversation && (
          <>
            <img
              src={conversation.property.images[0]?.url || '/placeholder.jpg'}
              alt={conversation.property.title}
              className="w-12 h-12 rounded object-cover"
            />
            <div>
              <h2 className="font-semibold">{conversation.property.title}</h2>
              <p className="text-sm text-gray-600">
                ${conversation.property.price.toLocaleString()}
              </p>
            </div>
          </>
        )}
        {isConnected && (
          <span className="ml-auto text-green-600 text-sm">● Online</span>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => {
          const isOwn = message.sender._id === currentUserId;
          
          return (
            <div
              key={message._id}
              className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  isOwn
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-900'
                }`}
              >
                {!isOwn && (
                  <p className="text-xs font-semibold mb-1">{message.sender.name}</p>
                )}
                <p>{message.content.text}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
                  {new Date(message.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          );
        })}
        
        {otherUserTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-300 px-4 py-2 rounded-lg">
              <span className="italic text-sm">Typing...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="bg-white border-t p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            placeholder="Type a message..."
            className="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}