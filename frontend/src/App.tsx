import { useState } from 'react';
import ChatList from './components/ChatList';
import MessageView from './components/MessageView';


function App() {
  const [selectedHash, setSelectedHash] = useState<string | undefined>();

  return (
    // h-screen prevents vertical scrolling of the whole page
    // w-full ensures the container spans the entire browser width
    <div className="flex h-screen w-screen overflow-hidden">
      
      {/* Left Panel: Fixed width (80 = 20rem / 320px) */}
      <div className="w-80 h-full flex-shrink-0">
      <ChatList 
        onSelectChat={(hash) => setSelectedHash(hash)} 
        selectedHash={selectedHash} 
      />        
      </div>


      {/* Right Panel: flex-1 makes it fill all remaining space */}
      <div className="flex-1 h-full min-w-0"> 
        <MessageView selectedHash={selectedHash} />
      </div>

    </div>
  );
}

export default App;
