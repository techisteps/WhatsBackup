import { useState } from 'react';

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


const LinkifiedText = ({ text }: { text: string }) => {
  // Regex to detect standard URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  
  // Split text by URLs and map them to styled <a> tags
  const parts = text.split(urlRegex);

  return (
    <p className="whitespace-pre-wrap break-words text-gray-800 leading-relaxed">
      {parts.map((part, i) => {
        if (part.match(urlRegex)) {
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-medium underline underline-offset-4 decoration-blue-300 hover:decoration-blue-600 hover:text-blue-700 transition-all inline-flex items-center gap-1"
            >
              {part}
              {/* Optional external link icon */}
              <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          );
        }
        return part;
      })}
    </p>
  );
};

const SimpleLinkPreview = ({ url }: { url: string }) => (
  <div className="mt-1 mb-2 p-2 bg-black/5 rounded border-l-4 border-blue-500 flex flex-col">
    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">Link Preview</span>
    <span className="text-xs text-gray-600 truncate">{url}</span>
  </div>
);

export { ImageAttachment, VideoAttachment, AudioAttachment, VCardAttachment, PdfAttachment, LinkifiedText, SimpleLinkPreview };