import React from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

const ChatMessage = ({ message }) => {
  // Function to format the message with bold emotion, movie titles, genre, and description
  const formatMessage = (text) => {
    // Bold the emotion (e.g., "You seem to be feeling **sadness**.")
    let formattedText = text.replace(
      /You seem to be feeling (.*?)\./,
      'You seem to be feeling <strong>$1</strong>.'
    );

    // Bold movie titles (e.g., "1. **The Dark Knight (2008)**")
    formattedText = formattedText.replace(
      /(\d+\. )(.*?)(\n|$)/g,
      '$1<strong>$2</strong>$3'
    );

    // Bold "Genre" and "Description"
    formattedText = formattedText.replace(/\*\*Genre:\*\*/g, '<strong>Genre:</strong>');
    formattedText = formattedText.replace(/\*\*Description:\*\*/g, '<strong>Description:</strong>');

    // Replace \n with <br /> for line breaks
    return formattedText.replace(/\n/g, '<br />');
  };

  return (
    <div className="chat-message">
      <div className="chat-message-center">
        <div className={`avatar ${message.user === 'gpt' && 'chatgpt'}`}>
          {message.user === 'gpt' ? (
            <DotLottieReact
              src="https://lottie.host/9d745dee-52f0-47f3-9e3f-985354d08321/Byn2wWAH44.lottie"
              loop
              autoplay
            />
          ) : (
            <DotLottieReact
              src="https://lottie.host/b7d4d441-e8a5-4da0-9c10-1e507b7bf324/IjHsHqevCe.lottie"
              loop
              autoplay
            />
          )}
        </div>
        <div
          className="message"
          dangerouslySetInnerHTML={{ __html: formatMessage(message.message) }}
        />
      </div>
    </div>
  );
};

export default ChatMessage;