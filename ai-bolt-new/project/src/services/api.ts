const API_BASE_URL = 'http://localhost:8080';

export interface ChatRoom {
  roomId: number;
}

export const chatApi = {
  async sendMessage(roomId: number, userPrompt: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/${roomId}/chat?userPrompt=${encodeURIComponent(userPrompt)}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    return await response.text();
  },

  async getRoomList(): Promise<ChatRoom[]> {
    const response = await fetch(`${API_BASE_URL}/rooms`);

    if (!response.ok) {
      throw new Error('Failed to get room list');
    }

    return await response.json();
  },
};
