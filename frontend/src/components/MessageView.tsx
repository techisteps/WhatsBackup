import React, { useEffect, useState, useMemo } from 'react';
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


// 1. Image Component
const ImageAttachment = ({ fileName }: { fileName: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Path to your public media folder
  const imgSrc = `/media/${fileName}`;

  return (
    <div className="relative mt-2">
      {isExpanded && (
        /* Full-screen Overlay Background */
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsExpanded(false)}
        >
          <img 
            src={imgSrc} 
            alt="Expanded view" 
            className="max-h-full max-w-full rounded-lg shadow-2xl transition-transform duration-300 scale-100"
          />
        </div>
      )}

      {/* Consistent Thumbnail View */}
      <div 
        className={`relative overflow-hidden rounded-lg border border-gray-200 cursor-zoom-in transition-all duration-200 
          ${isExpanded ? 'opacity-0' : 'opacity-100'} 
          /* Set standard medium size here */
          w-48 h-48 md:w-64 md:h-64`}
        onClick={() => setIsExpanded(true)}
      >
        <img 
          src={imgSrc} 
          alt="Chat attachment" 
          className="w-full h-full object-cover" 
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    </div>
  );
};

// 2. Video Component
const VideoAttachment = ({ fileName }: { fileName: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const videoSrc = `/media/${fileName}`;

  return (
    <div className="relative mt-2">
      {isExpanded && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-default"
          onClick={() => setIsExpanded(false)}
        >
          {/* Close button for better mobile UX */}
          <button className="absolute top-6 right-6 text-white text-3xl">&times;</button>
          <video 
            controls autoPlay 
            className="max-h-[80vh] max-w-full rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking player controls
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        </div>
      )}

      {/* Consistent Medium Thumbnail */}
      <div 
        className="relative w-48 h-48 md:w-64 md:h-64 rounded-lg overflow-hidden border border-gray-200 cursor-pointer group"
        onClick={() => setIsExpanded(true)}
      >
        <video className="w-full h-full object-cover">
          <source src={videoSrc} type="video/mp4" />
        </video>
        {/* Play Icon Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
          <div className="w-12 h-12 bg-white/80 rounded-full flex items-center justify-center shadow-md">
            <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-gray-800 border-b-[8px] border-b-transparent ml-1" />
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. Audio Component
const AudioAttachment = ({ fileName }: { fileName: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const audioSrc = `/media/${fileName}`;

  return (
    <div className="relative mt-2">
      {isExpanded && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setIsExpanded(false)}
        >
          <div 
            className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-24 h-24 bg-blue-500 rounded-full mb-6 flex items-center justify-center text-white text-4xl">
              ♪
            </div>
            <p className="text-gray-900 font-bold mb-4 truncate w-full text-center">{fileName}</p>
            <audio controls autoPlay className="w-full">
              <source src={audioSrc} type="audio/ogg" />
            </audio>
            <button 
              className="mt-6 text-gray-500 text-sm font-semibold uppercase tracking-wider"
              onClick={() => setIsExpanded(false)}
            >
              Minimize
            </button>
          </div>
        </div>
      )}

      {/* Consistent Medium Audio Card */}
      <div 
        className="w-48 h-32 md:w-64 md:h-40 bg-gray-100 rounded-lg border border-gray-200 p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
        onClick={() => setIsExpanded(true)}
      >
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-2">
          <span className="text-blue-600">🔊</span>
        </div>
        <p className="text-[10px] text-gray-600 font-medium truncate w-full text-center">{fileName}</p>
        <p className="text-[9px] text-blue-500 mt-1 uppercase font-bold">Click to Play</p>
      </div>
    </div>
  );
};

// 4. Visiting Card (VCF) Component
const VCardAttachment = ({ fileName }: { fileName: string }) => (
  <div className="flex items-center p-3 bg-white border border-gray-200 rounded-md shadow-sm mt-1">
    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
      <span className="text-blue-600 font-bold">VC</span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 truncate">{fileName.replace('.vcf', '')}</p>
      <p className="text-xs text-gray-500">Contact Card</p>
    </div>
    <a href={`/media/${fileName}`} download className="text-blue-500 text-xs font-semibold ml-2">
      Download
    </a>
  </div>
);

// 5. PDF Attachment Card
const PdfAttachment = ({ fileName }: { fileName: string }) => {
  const fileUrl = `/media/${fileName}`;

  return (
    <div className="mt-2">
      {/* 
        The anchor tag wraps the card. 
        target="_blank" opens in a new tab.
        rel="noopener noreferrer" is a 2026 security best practice for external links.
      */}
      <a 
        href={fileUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center p-3 bg-white border border-red-100 rounded-lg shadow-sm hover:bg-red-50 hover:border-red-200 transition-all cursor-pointer group w-48 md:w-64"
      >
        <div className="w-10 h-10 bg-red-100 rounded flex items-center justify-center mr-3 shrink-0 group-hover:bg-red-200">
          <span className="text-red-600 font-bold text-xs">PDF</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-900 truncate">
            {fileName}
          </p>
          <p className="text-[10px] text-gray-500 uppercase tracking-tighter">
            View Document
          </p>
        </div>

        <div className="ml-2 text-gray-300 group-hover:text-red-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </div>
      </a>
    </div>
  );
};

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

// Filter messages based on search query
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    return messages.filter((msg) =>
      msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (msg.sender && msg.sender.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [messages, searchQuery]);

  if (!selectedHash) {
    return <div className="flex-1 flex items-center justify-center bg-[#f0f2f5] text-gray-500">Select a chat</div>;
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
        
        {/* Search Input Field */}
        <div className="px-4 pb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="Search messages..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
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
        style={{ height: '100%', width: '100%' }} // Critical: width 100%
            data={filteredMessages} // Use the filtered list
            initialTopMostItemIndex={filteredMessages.length - 1}
        followOutput="smooth"
        itemContent={(index, msg) => {
          const isSystem = msg.sender === null;
          const isMe = msg.sender === "Jai, Vodafone";
          // Pattern: IMG- (8 digits) -WA (4 digits) .jpg
          // const imagePattern = /^IMG-\d{8}-WA\d{4}\.jpg$/;
          // const isImageMessage = imagePattern.test(msg.content.trim());
          // // Regex to find the pattern anywhere in the string
          
          // const attachmentRegex = /(IMG-\d{8}-WA\d{4}\.jpg)\s\(file attached\)/g;
          // const att_matches = msg.content.match(attachmentRegex);
          // // const imageRegex = /IMG-\d{8}-WA\d{4}\.jpg/g;
          // // const matches = msg.content.match(imageRegex);

          // // If a match is found, use the first occurrence as the filename
          // // const fileName = matches ? matches[1] : null;          
          // const fileName = att_matches ?  att_matches[0].split(" ")[0] : null;

  // Match any characters followed by a file extension and "(file attached)"
  // const attachmentRegex = /(.+?\.(?:jpg|jpeg|png|mp4|opus|ogg|mp3|vcf))\s\(file attached\)/i;
  const attachmentRegex = /(.+?\.(?:jpg|jpeg|png|mp4|opus|ogg|mp3|vcf|pdf))\s\(file attached\)/i;
  const match = msg.content.match(attachmentRegex);
  const fileName = match ? match[1].trim() : null;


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
        {fileName ? (
          <div className="flex flex-col space-y-2">
            <FileRenderer fileName={fileName} />
            <p className="whitespace-pre-wrap break-words text-gray-800 opacity-70 italic text-xs">
              {msg.content}
            </p>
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
        )}
    </div>
  </div>
);
};

export default MessageView;
