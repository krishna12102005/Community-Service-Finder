"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Search,
  Send,
  Heart,
  ArrowLeft,
  MoreVertical,
  Paperclip,
  Smile
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const mockConversations = [
  {
    id: 1,
    name: "Sarah Johnson",
    lastMessage: "Thank you so much for offering to help!",
    time: "2m ago",
    unread: 2,
    online: true,
    avatar: "SJ"
  },
  {
    id: 2,
    name: "Michael Chen",
    lastMessage: "When would be a good time for tutoring?",
    time: "1h ago",
    unread: 0,
    online: true,
    avatar: "MC"
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    lastMessage: "I can help with grocery shopping tomorrow",
    time: "3h ago",
    unread: 1,
    online: false,
    avatar: "ER"
  },
  {
    id: 4,
    name: "David Park",
    lastMessage: "Great! I'll be there at 3 PM",
    time: "1d ago",
    unread: 0,
    online: false,
    avatar: "DP"
  }
];

const mockMessages = [
  {
    id: 1,
    sender: "them",
    content: "Hi! I saw your offer to help with tutoring. Are you still available?",
    time: "10:30 AM"
  },
  {
    id: 2,
    sender: "me",
    content: "Yes, I am! I'd be happy to help. What subject do you need help with?",
    time: "10:32 AM"
  },
  {
    id: 3,
    sender: "them",
    content: "It's for high school math - algebra and geometry specifically.",
    time: "10:35 AM"
  },
  {
    id: 4,
    sender: "me",
    content: "Perfect! Those are my strong subjects. When would work best for you?",
    time: "10:37 AM"
  },
  {
    id: 5,
    sender: "them",
    content: "How about this Saturday afternoon? Maybe around 2 PM?",
    time: "10:40 AM"
  },
  {
    id: 6,
    sender: "me",
    content: "Saturday at 2 PM works great! Would you prefer to meet at the library or online?",
    time: "10:42 AM"
  },
  {
    id: 7,
    sender: "them",
    content: "Library would be perfect. Thank you so much for offering to help!",
    time: "10:45 AM"
  }
];

export default function MessagesPage() {
  const [selectedChat, setSelectedChat] = useState(1);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const currentConversation = mockConversations.find(c => c.id === selectedChat);

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      // Handle message sending logic here
      setMessageInput("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary fill-primary" />
              <span className="text-xl font-bold">Messages</span>
            </div>
          </div>
          <Link href="/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
          {/* Conversations List */}
          <Card className="lg:col-span-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold mb-3">Conversations</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {mockConversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => setSelectedChat(conversation.id)}
                  className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors border-b ${
                    selectedChat === conversation.id ? 'bg-blue-50 hover:bg-blue-50' : ''
                  }`}
                >
                  <div className="relative">
                    <Avatar>
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {conversation.avatar}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                    )}
                  </div>
                  
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm truncate">
                        {conversation.name}
                      </span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {conversation.time}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.lastMessage}
                      </p>
                      {conversation.unread > 0 && (
                        <Badge className="ml-2 h-5 w-5 flex items-center justify-center rounded-full p-0 text-xs">
                          {conversation.unread}
                        </Badge>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Chat Window */}
          <Card className="lg:col-span-2 flex flex-col overflow-hidden">
            {/* Chat Header */}
            <div className="p-4 border-b flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar>
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {currentConversation?.avatar}
                    </AvatarFallback>
                  </Avatar>
                  {currentConversation?.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">{currentConversation?.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {currentConversation?.online ? 'Active now' : 'Last seen 2h ago'}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {mockMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] ${
                      message.sender === 'me'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-white border'
                    } rounded-2xl px-4 py-2`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <span className={`text-xs mt-1 block ${
                      message.sender === 'me' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                    }`}>
                      {message.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t bg-white">
              <div className="flex items-end gap-2">
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Paperclip className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Smile className="h-5 w-5" />
                </Button>
                <Input
                  placeholder="Type a message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Press Enter to send
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}