export interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
}

export interface ChatRoom {
  roomId: number;
  messages: Message[];
  isStarted: boolean;
  isEnded: boolean;
}
