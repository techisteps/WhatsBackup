import React, { useEffect, useState } from 'react';
import { Virtuoso } from 'react-virtuoso';

interface Message {
  id: number;
  sender: string | null;
  content: string;
  timestamp: string;
}

interface MessageViewProps {
  selectedHash?: string;
}

const MessageView: React.FC<MessageViewProps> = ({ selectedHash }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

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

  return (
  <div className="flex-1 flex flex-col h-full bg-[#e5ddd5] overflow-hidden w-full">
    {/* Header - Ensure it spans full width */}
    <div className="w-full p-4 bg-[#f0f2f5] border-b flex items-center shadow-sm z-10">
      <div className="w-10 h-10 rounded-full bg-gray-400 mr-3 shrink-0" />
      <div className="min-w-0">
        <h2 className="font-semibold text-gray-800 truncate">Chat Archive</h2>
        <p className="text-xs text-gray-500 truncate">{selectedHash}</p>
      </div>
    </div>

    {/* Virtuoso Container - Force it to fill the panel */}
    <div className="flex-1 w-full">
      <Virtuoso
        style={{ height: '100%', width: '100%' }} // Critical: width 100%
        data={messages}
        initialTopMostItemIndex={messages.length - 1}
        followOutput="smooth"
        itemContent={(index, msg) => {
          const isSystem = msg.sender === null;
          const isMe = msg.sender === "Jai, Vodafone";
          // Pattern: IMG- (8 digits) -WA (4 digits) .jpg
          // const imagePattern = /^IMG-\d{8}-WA\d{4}\.jpg$/;
          // const isImageMessage = imagePattern.test(msg.content.trim());
          // // Regex to find the pattern anywhere in the string
          
          const attachmentRegex = /(IMG-\d{8}-WA\d{4}\.jpg)\s\(file attached\)/g;
          const att_matches = msg.content.match(attachmentRegex);
          // const imageRegex = /IMG-\d{8}-WA\d{4}\.jpg/g;
          // const matches = msg.content.match(imageRegex);

          // If a match is found, use the first occurrence as the filename
          // const fileName = matches ? matches[1] : null;          
          const fileName = att_matches ?  att_matches[0].split(" ")[0] : null;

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
          {/* Conditional Media Rendering */}
          {fileName ? (
            <div className="flex flex-col space-y-2">
              <img 
                src={`/media/${fileName}`} 
                alt="Chat Media"
                className="max-w-full rounded-md mt-1 border border-gray-100 cursor-pointer"
                onError={(e) => {
                   // If file is missing in public/media, hide the broken image icon
                   e.currentTarget.style.display = 'none';
                }}
              />
              {/* Show the original text (e.g., "IMG-... (file attached)") below the image */}
              <p className="whitespace-pre-wrap break-words text-gray-800">{msg.content}</p>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words text-gray-800">{msg.content}</p>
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
    </div>
  </div>
);
};

export default MessageView;
