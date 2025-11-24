import { useState, useEffect, useRef } from 'react';
import axios from '../api/axios';
import Navbar from '../components/Navbar';
import ChatHistorySidebar from '../components/ChatHistorySidebar';
import FileUpload from '../components/FileUpload';
import SuggestedQuestions from '../components/SuggestedQuestions';
import Visualization from '../components/Visualization';
import { Send, Loader, Bot, User, Menu, Paperclip, X, FileText, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Chat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [useDocuments, setUseDocuments] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await axios.get('/api/chat/documents');
      setUploadedDocuments(response.data);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleSendMessage = async (messageText = null) => {
    const textToSend = messageText || inputMessage.trim();
    if (!textToSend || loading) return;

    setInputMessage('');
    
    // Add user message
    const userMessage = { type: 'user', content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await axios.post(`/api/chat/query?use_documents=${useDocuments}`, {
        question: textToSend,
      });

      // Add bot response
      setMessages((prev) => [
        ...prev,
        {
          type: 'bot',
          content: response.data.answer,
          visualizations: response.data.visualizations,
          timestamp: response.data.timestamp,
        },
      ]);
    } catch (error) {
      toast.error('Failed to get response. Please try again.');
      setMessages((prev) => [
        ...prev,
        {
          type: 'bot',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          visualizations: [],
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputMessage('');
    toast.success('New chat started');
  };

  const handleSelectChat = (chat) => {
    setMessages([
      { type: 'user', content: chat.question },
      {
        type: 'bot',
        content: chat.answer,
        visualizations: chat.visualizations,
        timestamp: chat.timestamp,
      },
    ]);
    setShowSidebar(false);
    toast.success('Chat loaded');
  };

  const handleFileUploadComplete = (file) => {
    setUploadedDocuments(prev => [...prev, file]);
    setShowFileUpload(false);
    toast.success('Document uploaded! You can now chat with it.');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 transition-colors">
      <Toaster position="top-right" />
      <Navbar />
      
      {/* Chat History Sidebar */}
      <ChatHistorySidebar
        isOpen={showSidebar}
        onClose={() => setShowSidebar(false)}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
      />

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header Controls */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setShowSidebar(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-dark-800 border dark:border-dark-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors shadow-sm"
          >
            <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Chat History
            </span>
          </button>

          <div className="flex items-center space-x-3">
            {/* Document Mode Toggle */}
            {uploadedDocuments.length > 0 && (
              <button
                onClick={() => setUseDocuments(!useDocuments)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  useDocuments
                    ? 'bg-primary-600 text-white'
                    : 'bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 border dark:border-dark-700'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {useDocuments ? 'Document Mode' : 'SQL Mode'}
                </span>
              </button>
            )}

            {/* File Upload Button */}
            <button
              onClick={() => setShowFileUpload(!showFileUpload)}
              className="flex items-center space-x-2 px-4 py-2 bg-white dark:bg-dark-800 border dark:border-dark-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
            >
              <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Upload Files
              </span>
              {uploadedDocuments.length > 0 && (
                <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-xs font-semibold">
                  {uploadedDocuments.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* File Upload Panel */}
        <AnimatePresence>
          {showFileUpload && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="bg-white dark:bg-dark-800 rounded-lg shadow-md p-6 border dark:border-dark-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                    Upload Documents
                  </h3>
                  <button
                    onClick={() => setShowFileUpload(false)}
                    className="p-1 hover:bg-gray-100 dark:hover:bg-dark-700 rounded"
                  >
                    <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </button>
                </div>
                <FileUpload onUploadComplete={handleFileUploadComplete} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Chat Container */}
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow-lg border dark:border-dark-700 min-h-[600px] flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center">
                {/* Welcome Message */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center mb-8"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                    <Sparkles className="w-10 h-10 text-white" strokeWidth={2} />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Welcome back, {user?.full_name?.split(' ')[0]}! 👋
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                    I'm your AI-powered BI assistant. Ask me anything about your data or upload documents to chat with them.
                  </p>
                </motion.div>

                {/* Suggested Questions */}
                <div className="w-full max-w-4xl">
                  <SuggestedQuestions onSelect={handleSendMessage} />
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div
                      className={`flex items-start space-x-3 ${
                        message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                      }`}
                    >
                      {/* Avatar */}
                      {message.type === 'bot' ? (
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg">
                          <Bot className="w-6 h-6 text-white" />
                        </div>
                      ) : (
                        <div className="flex-shrink-0">
                          {user?.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt={user.full_name}
                              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-500 to-gray-700 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
                              {getInitials(user?.full_name)}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Message Content */}
                      <div
                        className={`flex-1 max-w-[80%] ${
                          message.type === 'user' ? 'flex justify-end' : ''
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-6 py-4 ${
                            message.type === 'user'
                              ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg'
                              : 'bg-gray-100 dark:bg-dark-700 text-gray-800 dark:text-gray-200'
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {message.content}
                          </p>
                        </div>

                        {/* Visualizations */}
                        {message.visualizations && message.visualizations.length > 0 && (
                          <div className="mt-4 space-y-4">
                            {message.visualizations.map((viz, vizIndex) => (
                              <Visualization key={vizIndex} data={viz} />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start space-x-3"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div className="bg-gray-100 dark:bg-dark-700 rounded-2xl px-6 py-4">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Form */}
          <div className="border-t dark:border-dark-700 p-4 bg-gray-50 dark:bg-dark-900">
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex space-x-3">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    useDocuments
                      ? "Ask a question about your documents..."
                      : "Ask a question about your data..."
                  }
                  rows={1}
                  className="w-full px-4 py-3 pr-12 border dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
                  disabled={loading}
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                  onInput={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center space-x-2"
              >
                {loading ? (
                  <Loader className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
                <span className="hidden md:inline font-medium">Send</span>
              </button>
            </form>
            
            {/* Helper Text */}
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
              {useDocuments ? (
                <span>💡 Chatting with your uploaded documents</span>
              ) : (
                <span>💡 Press Enter to send, Shift+Enter for new line</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;