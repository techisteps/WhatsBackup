import React, { useEffect, useState, useMemo } from 'react';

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
  const [searchQuery, setSearchQuery] = useState(''); // New search state
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Filter Logic: Unconditionally call useMemo
  const filteredChats = useMemo(() => {
    return chats.filter((chat) =>
      chat.file_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [chats, searchQuery]);

  useEffect(() => {
    const fetchChats = async () => {
      try {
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

  // 2. Early returns for Loading/Error (Safe because all hooks are above)
  if (loading) return <div className="p-4 text-gray-500">Loading chats...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="flex flex-col w-80 h-screen bg-gray-50 border-r border-gray-200">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h1 className="text-xl font-bold text-gray-800">WhatsApp Chats</h1>
        <p className="text-xs text-gray-500">{chats.length} archives processed</p>
      </div>

      {/* 3. Search Bar UI */}
      <div className="p-3 bg-gray-50 border-b border-gray-200">
        <div className="relative">
          <input
            type="text"
            placeholder="Search chat archives..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          {searchQuery && (
            // <button 
            //   onClick={() => setSearchQuery('')}
            //   className="absolute right-3 top-0 text-gray-400 hover:text-gray-600"
            // >
            //   &#x58;
              
            // </button>
            <span onClick={() => setSearchQuery('')} 
            // className="absolute right-3 top-2.5 text-gray-400"
            className="absolute right-0 p-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10"
            >
              ❌
            </span>
          )}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {filteredChats.length === 0 ? (
          <div className="p-4 text-center text-gray-400 text-sm italic">
            No chats found
          </div>
        ) : (
          filteredChats.map((chat) => (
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
          ))
        )}
      </div>
    </div>
  );
};

export default ChatList;
