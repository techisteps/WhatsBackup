import React, { useEffect, useState } from 'react';

interface ChatItem {
  id: number;
  file_name: string;
  hash: string;
  process_ts: string;
}

interface ChatListProps {
  onSelectChat: (hash: string) => void;
  selectedHash?: string;
}

const ChatList: React.FC<ChatListProps> = ({ onSelectChat, selectedHash }) => {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        // We use localhost:5055 as per your API spec
        const response = await fetch('http://localhost:5055/api/chat_list');
        if (!response.ok) throw new Error('Failed to fetch chat list');
        
        const data = await response.json();
        setChats(data.messages);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  if (loading) return <div className="p-4 text-gray-500">Loading chats...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="flex flex-col w-80 h-screen bg-gray-50 border-r border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h1 className="text-xl font-bold text-gray-800">WhatsApp Chats</h1>
        <p className="text-xs text-gray-500">{chats.length} archives processed</p>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <button
            key={chat.hash}
            onClick={() => onSelectChat(chat.hash)}
            className={`w-full text-left p-4 transition-colors border-b border-gray-100 hover:bg-blue-50 ${
              selectedHash === chat.hash ? 'bg-blue-100 border-l-4 border-l-blue-600' : 'bg-white'
            }`}
          >
            <div className="font-medium text-gray-300 truncate">
              {chat.file_name.replace('.zip', '').replace('WhatsApp Chat with ', '')}
            </div>
            <div className="text-xs text-gray-500 mt-1 flex justify-between">
              <span>Processed: {new Date(chat.process_ts).toLocaleDateString()}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChatList;
