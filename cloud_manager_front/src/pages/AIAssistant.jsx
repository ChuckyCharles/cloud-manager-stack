import React, { useState, useRef, useEffect } from 'react';
import { FaRobot, FaUser, FaPaperPlane, FaThumbsUp, FaThumbsDown } from 'react-icons/fa';

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your AI Assistant powered by Claude. I can help you with recommendations for infrastructure, monitoring, security, and cost optimization. What would you like to know?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputMessage;
    setInputMessage('');
    setIsLoading(true);
    setStreamingMessage('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/v1/ai-assistant/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          message: messageToSend,
          context: {}
        })
      });

      if (!response.ok) {
        throw new Error('AI streaming service unavailable');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      let suggestions = [];
      let metadata = {};

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.chunk) {
                fullResponse += data.chunk;
                setStreamingMessage(fullResponse);
              } else if (data.done) {
                suggestions = data.suggestions || [];
                metadata = data.metadata || {};
                setIsStreaming(false);
                setIsLoading(false);

                // Add completed message to chat
                const aiMessage = {
                  id: Date.now() + 1,
                  type: 'ai',
                  content: data.full_response || fullResponse,
                  timestamp: new Date(),
                  suggestions: suggestions,
                  metadata: metadata,
                  cached: false,
                  responseTime: metadata.processing_time || 0
                };

                setMessages(prev => [...prev, aiMessage]);
                setStreamingMessage('');
                break;
              } else if (data.error) {
                setIsStreaming(false);
                setIsLoading(false);
                setStreamingMessage('');
                const errorMessage = {
                  id: Date.now() + 1,
                  type: 'ai',
                  content: 'Sorry, I\'m having trouble connecting to the AI service. Please try again later.',
                  timestamp: new Date(),
                  isError: true
                };
                setMessages(prev => [...prev, errorMessage]);
                break;
              }
            } catch (e) {
              console.error('Error parsing streaming data:', e);
            }
          }
        }
      }

    } catch (error) {
      console.error('AI streaming error:', error);
      setIsStreaming(false);
      setIsLoading(false);
      setStreamingMessage('');

      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: 'Sorry, I\'m having trouble connecting to the AI service. Please try again later.',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
  };

  const handleFeedback = async (messageId, rating) => {
    const message = messages.find(m => m.id === messageId);
    if (!message || !message.metadata) return;

    try {
      await fetch('/api/v1/ai-assistant/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          conversation_id: `conv_${Date.now()}`, // Simplified conversation ID
          rating: rating
        })
      });

      // Update message to show feedback given
      setMessages(prev => prev.map(m =>
        m.id === messageId ? { ...m, feedbackGiven: true } : m
      ));
    } catch (error) {
      console.error('Feedback submission error:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <FaRobot className="text-green-600 text-2xl" />
          <div>
            <h1 className="text-xl font-semibold text-gray-900">AI Assistant</h1>
            <p className="text-sm text-gray-600">Powered by Claude • Intelligent cloud infrastructure recommendations</p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.type === 'ai' && (
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                <FaRobot className="text-white text-sm" />
              </div>
            )}
            <div className="max-w-xs lg:max-w-md">
              <div
                className={`px-4 py-2 rounded-lg ${
                  message.type === 'user'
                    ? 'bg-green-600 text-white'
                    : message.isError
                      ? 'bg-red-100 border border-red-300 text-red-900'
                      : 'bg-white border border-gray-200 text-gray-900'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <div className={`text-xs mt-1 flex items-center gap-2 ${
                  message.type === 'user' ? 'text-green-100' : 'text-gray-500'
                }`}>
                  <span>{message.timestamp.toLocaleTimeString()}</span>
                  {message.cached && <span className="text-blue-500">⚡ cached</span>}
                  {message.responseTime && <span>{message.responseTime.toFixed(2)}s</span>}
                </div>
              </div>

              {/* AI Message Actions */}
              {message.type === 'ai' && !message.feedbackGiven && !message.isError && (
                <div className="flex gap-2 mt-2 ml-2">
                  <button
                    onClick={() => handleFeedback(message.id, 5)}
                    className="text-green-600 hover:text-green-800 text-sm flex items-center gap-1"
                  >
                    <FaThumbsUp className="text-xs" /> Helpful
                  </button>
                  <button
                    onClick={() => handleFeedback(message.id, 1)}
                    className="text-red-600 hover:text-red-800 text-sm flex items-center gap-1"
                  >
                    <FaThumbsDown className="text-xs" /> Not helpful
                  </button>
                </div>
              )}

              {/* Suggestions */}
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="mt-2 ml-2 space-y-1">
                  <p className="text-xs text-gray-600">Suggested questions:</p>
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="block text-xs text-blue-600 hover:text-blue-800 underline"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {message.type === 'user' && (
              <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                <FaUser className="text-white text-sm" />
              </div>
            )}
          </div>
        ))}

        {/* Streaming message */}
        {isStreaming && streamingMessage && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
              <FaRobot className="text-white text-sm" />
            </div>
            <div className="max-w-xs lg:max-w-md">
              <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg">
                <p className="text-sm text-gray-900">{streamingMessage}</p>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span>AI is typing</span>
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading indicator (fallback) */}
        {isLoading && !isStreaming && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
              <FaRobot className="text-white text-sm" />
            </div>
            <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me about infrastructure, monitoring, security, or cost optimization..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaPaperPlane className="text-sm" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;