import React from 'react';
import { MessageSquare } from 'lucide-react';

const Navbar = () => {
  return (
    <>
    <nav className="w-full bg-[#2e5266] border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <MessageSquare className="h-6 w-6 text-blue-600" />
            <span className="ml-2 text-2xl font-bold text-[#D3D0CB]">SenFlix</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            <a href="#" className="text-[#D3D0CB] hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Home</a>
            <a href="#" className="text-[#D3D0CB] hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">Chat</a>
            <a href="#" className="text-[#D3D0CB] hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium">History</a>
            {/* <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
              Start Chat
            </button> */}
          </div>

          <button className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
    </>
  );
};

export default Navbar;