import React from 'react';
import './InitialChatbot.css';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

function InitialChatbot({ onChatOpen }) {
  return (
    <div className="initial-chatbot">
      <DotLottieReact
      src="https://lottie.host/9d745dee-52f0-47f3-9e3f-985354d08321/Byn2wWAH44.lottie"
      loop
      autoplay
      alt="Chatbot" 
      onClick={onChatOpen} 
      className='chatbot-img'
    />
    </div>
  );
}

export default InitialChatbot;

