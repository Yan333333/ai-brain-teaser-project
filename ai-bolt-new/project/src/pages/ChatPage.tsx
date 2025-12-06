import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Bot, User } from 'lucide-react';
import { chatApi } from '../services/api';
import { Message } from '../types';

function ChatPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [historyRooms, setHistoryRooms] = useState<{ roomId: number }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    loadHistoryRooms();
  }, []);

  const loadHistoryRooms = async () => {
  try {
    const rooms = await chatApi.getRoomList();
    
    console.log('API返回的rooms:', rooms); // 调试用
    
    // 直接使用API返回的数据，因为chatApi.getRoomList()应该已经返回ChatRoom[]类型
    // 只需要确保是数组
    if (!Array.isArray(rooms)) {
      console.warn('API返回的不是数组:', rooms);
      setHistoryRooms([]);
      return;
    }
    
    // 过滤掉无效数据
    const validRooms = rooms.filter(room => 
      room && 
      typeof room === 'object' && 
      'roomId' in room && 
      typeof room.roomId === 'number'
    );
    
    console.log('有效的房间数据:', validRooms);
    
    // 设置状态
    setHistoryRooms(validRooms);
    
  } catch (error) {
    console.error('Failed to load history rooms:', error);
    
    // 如果API调用失败，使用空数组
    setHistoryRooms([]);
  }
};

  const handleStart = async () => {
    if (!roomId || isStarted) return;

    setIsLoading(true);
    try {
      const aiResponse = await chatApi.sendMessage(parseInt(roomId), '开始');

      const userMessage: Message = {
        role: 'user',
        content: '开始',
        timestamp: Date.now(),
      };

      const aiMessage: Message = {
        role: 'ai',
        content: aiResponse,
        timestamp: Date.now() + 1,
      };

      setMessages([userMessage, aiMessage]);
      setIsStarted(true);

      if (aiResponse.includes('【游戏已结束】')) {
        setIsEnded(true);
      }
    } catch (error) {
      console.error('Failed to start game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnd = async () => {
    if (!roomId || isEnded) return;

    setIsLoading(true);
    try {
      const aiResponse = await chatApi.sendMessage(parseInt(roomId), '结束');

      const userMessage: Message = {
        role: 'user',
        content: '结束',
        timestamp: Date.now(),
      };

      const aiMessage: Message = {
        role: 'ai',
        content: aiResponse,
        timestamp: Date.now() + 1,
      };

      setMessages([...messages, userMessage, aiMessage]);
      setIsEnded(true);
    } catch (error) {
      console.error('Failed to end game:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !roomId || !isStarted || isEnded || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue,
      timestamp: Date.now(),
    };

    setMessages([...messages, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const aiResponse = await chatApi.sendMessage(parseInt(roomId), inputValue);

      const aiMessage: Message = {
        role: 'ai',
        content: aiResponse,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (aiResponse.includes('【游戏已结束】')) {
        setIsEnded(true);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 p-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">历史对话</h2>
        <div className="space-y-2">
          {historyRooms.map((room, index) => (
            <button
              key={room.roomId}
              onClick={() => window.location.href = `/chat/${room.roomId}`}
              className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <span className="text-gray-700">对话 {index + 1}</span>
              <div className="text-xs text-gray-500 mt-1">房间号: {room.roomId}</div>
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-800">AI 脑筋急转弯</h1>
          <p className="text-sm text-gray-500 mt-1">房间号: {roomId}</p>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              点击"开始"按钮开始游戏
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} items-start gap-3`}
                >
                  {message.role === 'ai' && (
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-2xl px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white border border-gray-200 text-gray-800'
                    }`}
                  >
                    {message.content}
                  </div>
                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <footer className="bg-white border-t border-gray-200 p-4">
          <div className="flex gap-2 mb-3">
            <button
              onClick={handleStart}
              disabled={isStarted || isLoading}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              开始
            </button>
            <button
              onClick={handleEnd}
              disabled={!isStarted || isEnded || isLoading}
              className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              结束游戏
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="请输入内容"
              disabled={!isStarted || isEnded || isLoading}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || !isStarted || isEnded || isLoading}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
              发送
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default ChatPage;
