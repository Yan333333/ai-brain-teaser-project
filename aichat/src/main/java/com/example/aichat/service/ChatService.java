package com.example.aichat.service;

import com.example.aichat.model.ChatRoom;

import java.util.List;

public interface ChatService {

    String doChat(Long roomId,String userPrompt);

    List<ChatRoom> getChatRooms();
}
