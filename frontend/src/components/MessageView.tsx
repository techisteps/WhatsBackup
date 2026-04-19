import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Virtuoso } from 'react-virtuoso';
import { ImageAttachment } from './Attachments';
import { VideoAttachment } from './Attachments';
import { AudioAttachment } from './Attachments';
import { VCardAttachment } from './Attachments';
import { PdfAttachment } from './Attachments';
import { LinkifiedText } from './Attachments';
import { SimpleLinkPreview } from './Attachments';

interface Message {
  id: number;
  sender: string | null;
  content: string;
  timestamp: string;
}

interface MessageViewProps {
  selectedHash?: string;
}



const FileRenderer = ({ fileName }: { fileName: string }) => {
  const extension = fileName.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'jpg':
    case 'jpeg':
    case 'png':
      return <ImageAttachment fileName={fileName} />;
    case 'mp4':
      return <VideoAttachment fileName={fileName} />;
    case 'opus':
    case 'ogg':
    case 'mp3':
      return <AudioAttachment fileName={fileName} />;
    case 'vcf':
      return <VCardAttachment fileName={fileName} />;
    case 'pdf': // New PDF Case
      return <PdfAttachment fileName={fileName} />;
    default:
      return (
        <a href={`/media/${fileName}`} download className="text-blue-600 underline">
          Download File ({fileName})
        </a>
      );
  }
};


const MessageView: React.FC<MessageViewProps> = ({ selectedHash }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState(''); // New state for search
  const [jumpQuery, setJumpQuery] = useState(''); // New state for jump search
  const [currentJumpIndex, setCurrentJumpIndex] = useState(-1); // Track current jump position
  const [loading, setLoading] = useState(false);
  const virtuosoRef = useRef<any>(null);


// Filter messages based on search query
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    return messages.filter((msg) =>
      msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (msg.sender && msg.sender.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [messages, searchQuery]);

  // Find all matching message indices
  const findMatchingIndices = (query: string) => {
    return messages.reduce((indices, msg, index) => {
      if (msg.content.toLowerCase().includes(query) ||
          (msg.sender && msg.sender.toLowerCase().includes(query))) {
        indices.push(index);
      }
      return indices;
    }, [] as number[]);
  };

  // Handle jump to next found message
  const handleJumpToMessage = () => {
    if (!jumpQuery.trim() || messages.length === 0) return;
    
    const query = jumpQuery.toLowerCase();
    const matchingIndices = findMatchingIndices(query);
    console.log("Matching Indices:", matchingIndices);
    
    if (matchingIndices.length === 0) return;
    
    // If this is a new search or we've reached the end, start from the beginning
    const nextIndex = currentJumpIndex === -1 || currentJumpIndex >= matchingIndices.length - 1 
      ? 0 
      : currentJumpIndex + 1;
    
    setCurrentJumpIndex(nextIndex);
    console.log("Jumping to index:", matchingIndices[nextIndex]);
    
    if (virtuosoRef.current) {
      virtuosoRef.current.scrollToIndex(matchingIndices[nextIndex]);
    }
  };

  // Reset jump index when query changes
  useEffect(() => {
    setCurrentJumpIndex(-1);
  }, [jumpQuery]);

  useEffect(() => {
    if (!selectedHash) return;

    const fetchMessages = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:5055/api/messages/${selectedHash}`);
        const data = await response.json();
        setMessages(data.messages);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [selectedHash]);

  if (!selectedHash) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f0f2f5] text-gray-500">
        Select a chat to view messages
      </div>
    );
  }


  if (!selectedHash) {
    return <div className="flex-1 flex items-center justify-center bg-[#f0f2f5] text-gray-500">Select a chat</div>;
  }

  // 2. NEW early return: Currently fetching data
  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 text-sm animate-pulse">Loading messages...</p>
      </div>
    );
  }

  return (
  <div className="flex-1 flex flex-col h-full bg-[#e5ddd5] overflow-hidden w-full">
      {/* 1. Updated Header with Search Bar */}
      <div className="w-full bg-[#f0f2f5] border-b shadow-sm z-10">
        <div className="p-4 flex items-center">
          <div className="w-10 h-10 rounded-full bg-gray-400 mr-3 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-gray-800 truncate">Chat Archive</h2>
            <p className="text-xs text-gray-500 truncate">{selectedHash}</p>
          </div>
        </div>
        
{/* Search Input Fields */}
        <div className="px-4 pb-3 space-y-2">
          {/* Filter Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Filter messages..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            {searchQuery && (
              // <button 
              //   onClick={() => setSearchQuery('')}
              //   className="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
              // >
              //   ✕
              // </button>
              <span onClick={() => setSearchQuery('')} 
              // className="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
              className="absolute right-0 p-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10"
              >
              ❌
            </span>
            )}
          </div>
          
          {/* Jump to Message Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Find and jump to message..."
              className="w-full pl-10 pr-20 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 transition-all"
              value={jumpQuery}
              onChange={(e) => setJumpQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleJumpToMessage()}
            />
            <span className="absolute left-3 top-2.5 text-gray-400">⚡</span>

<div className="absolute right-0 top-0 h-full flex items-center gap-2">
            {jumpQuery && (
              // <button 
              //   onClick={() => setJumpQuery('')}
              //   className="absolute right-16 top-2 text-gray-400 hover:text-gray-600"
              // >
              //   ✕
              // </button>
              <span onClick={() => setJumpQuery('')} 
              // className="absolute right-50 top-2 text-gray-400 hover:text-gray-600"
              // className="absolute right-24 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer z-10"
              className="text-gray-400 hover:text-gray-600 cursor-pointer p-2"
              >
              ❌
            </span>
            )}

            {/* <button 
              onClick={handleJumpToMessage}
              className="absolute right-3 top-2 px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors"
            > */}
            <span 
              onClick={handleJumpToMessage}
              // className="absolute right-10 px-4 h-10 rounded-lg text-gray-900 bg-green-500 text-white text-md rounded hover:bg-green-600 transition-colors"
              // className="absolute right-0 top-0 h-full px-4 flex items-center justify-center bg-green-500 text-white text-md rounded-r-lg hover:bg-green-600 transition-colors cursor-pointer"
              className="h-full px-4 flex items-center justify-center bg-green-500 text-white text-sm font-medium rounded-r-lg hover:bg-green-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              {currentJumpIndex === -1 ? 'Find' : `Next (${currentJumpIndex + 1})`}
            </span>
</div>
          </div>
        </div>
      </div>

    {/* Virtuoso Container - Force it to fill the panel */}
    <div className="flex-1 w-full">
       {filteredMessages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
            No messages found matching "{searchQuery}"
          </div>
        ) : (
<Virtuoso
        ref={virtuosoRef}
        style={{ height: '100%', width: '100%' }} // Critical: width 100%
            data={filteredMessages} // Use the filtered list
            initialTopMostItemIndex={filteredMessages.length - 1}
        followOutput="smooth"
        itemContent={(_index, msg) => {
          const isSystem = msg.sender === null;
          const isMe = msg.sender === "Jai, Vodafone";

          const attachmentRegex = /(.+?\.(?:jpg|jpeg|png|mp4|opus|ogg|mp3|vcf|pdf))\s\(file attached\)/i;
          const match = msg.content.match(attachmentRegex);
          const fileName = match ? match[1].trim() : null;

  // 2. New: Logic to detect if the message contains a URL for a preview
  const urlRegex = /(https?:\/\/[^\s]+)/;
  const urlMatch = msg.content.match(urlRegex);
  const firstUrl = urlMatch ? urlMatch[0] : null;          

          return (
            /* item wrapper: w-full ensures the bubble can move to the left or right edge */
            <div className="w-full pb-2 px-4 md:px-10"> 
              <div className={`flex ${isSystem ? 'justify-center' : isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`
                  /* Increase max-width to 85% or 90% for laptop screens */
                  max-w-[85%] md:max-w-[70%] px-3 py-2 rounded-lg shadow-sm text-sm relative
                  ${isSystem ? 'bg-[#fff5c4] text-gray-700 text-xs italic my-2' : 
                    isMe ? 'bg-[#dcf8c6] rounded-tr-none' : 'bg-white rounded-tl-none'}
                `}>
                  {!isSystem && !isMe && (
                    <div className="text-[10px] font-bold text-blue-600 mb-1">{msg.sender}</div>
                  )}
                  {/* <p className="whitespace-pre-wrap break-words text-gray-800">{msg.content}</p> */}
                  {/* New: Conditional Image Rendering */}
        {/* {fileName ? (
          <div className="flex flex-col space-y-2">
            <FileRenderer fileName={fileName} />
            <p className="whitespace-pre-wrap break-words text-gray-800 opacity-70 italic text-xs">
              {msg.content}
            </p>
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words text-gray-800">{msg.content}</p>
        )} */}

          {/* Use the new LinkifiedText component here */}
          {/* {fileName ? (
            <div className="flex flex-col space-y-2">
              <FileRenderer fileName={fileName} />
              <LinkifiedText text={msg.content} />
            </div>
          ) : (
            <LinkifiedText text={msg.content} />
          )} */}


          {fileName ? (
            /* Prioritize File Attachments (Images, PDFs, etc.) */
            <div className="flex flex-col space-y-2">
              <FileRenderer fileName={fileName} />
              <LinkifiedText text={msg.content} />
            </div>
          ) : (
            /* Otherwise, show Link Preview if a URL exists, then the text */
            <div className="flex flex-col">
              {firstUrl && <SimpleLinkPreview url={firstUrl} />}
              <LinkifiedText text={msg.content} />
            </div>
          )}



                  {!isSystem && (
                    <div className="text-[9px] text-gray-500 text-right mt-1">
                      {msg.timestamp}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        }}
      />
        )}
    </div>
  </div>
);
};

export default MessageView;
