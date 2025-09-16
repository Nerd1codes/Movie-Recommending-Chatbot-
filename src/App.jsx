import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import ChatMessage from './components/ChatMessage';
import InitialChatbot from './components/InitialChatbot';

function App() {
  const [input, setInput] = useState("");
  const [chatLog, setChatLog] = useState([{
    user: "gpt",
    message: "How can I help you today?"
  }]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const chatLogRef = useRef(null);

  const scrollToBottom = () => {
    if (chatLogRef.current) {
      chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatLog]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (input.trim()) {
      const userMessage = {
        user: "me",
        message: input
      };

      setChatLog(prevLog => [...prevLog, userMessage]);
      setInput("");
      setIsLoading(true);

      try {
        const response = await fetch('http://127.0.0.1:5000/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ statement: input })
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP error! status: ${response.status}, ${errorText}`);
        }

        const data = await response.json();

        // Add AI response to chat log
        const aiMessage = {
          user: "gpt",
          message: data.chatbot_message  // Use the formatted chatbot message
        };
        setChatLog(prevLog => [...prevLog, aiMessage]);
      } catch (error) {
        console.error('Error:', error);
        setError(error.message);
        setChatLog(prevLog => [
          ...prevLog,
          { user: "gpt", message: "Sorry, I encountered an error. Please try again." }
        ]);
      } finally {
        setIsLoading(false);
      }
    }
  }

  return (
    <div id="root">
      <Navbar />
      <div className="App">
        {isChatOpen ? (
          <section className="chatbox rounded-box"
            style={{
              width: '80%',
              maxWidth: '800px',
              margin: '0 auto'
            }}>
            <div
              className="chat-log"
              ref={chatLogRef}
              style={{
                overflowY: 'auto',
                maxHeight: 'calc(100vh - 120px)',
                padding: '10px'
              }}
            >
              {chatLog.map((message, index) => (
                <ChatMessage key={index} message={message} />
              ))}
              {isLoading && (
                <div className="loading-message">
                  Processing your request...
                </div>
              )}
              {error && (
                <div className="error-message">
                  Error: {error}
                </div>
              )}
            </div>
            <div className="chat-input-holder">
              <form onSubmit={handleSubmit}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="chat-input-textarea"
                  placeholder="What's your mood today!"
                  disabled={isLoading}
                />
              </form>
            </div>
          </section>
        ) : (
          <InitialChatbot onChatOpen={() => setIsChatOpen(true)} />
        )}
      </div>
    </div>
  );
}

export default App;