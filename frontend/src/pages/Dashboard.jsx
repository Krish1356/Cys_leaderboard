import React, { useState } from 'react';
import { useAuth } from '../utils/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState('');
  
  const handleSave = () => {
    // In a real implementation, we would send the content to the backend
    console.log("Saving content:", content);
    alert("Content saved successfully!");
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-dark pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="bg-gray-900 rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-gray-800 border-b border-gray-700">
            <h1 className="text-2xl font-cyber text-cyscom">Lead Dashboard</h1>
          </div>
          
          <div className="p-6">
            <div className="mb-8">
              <h2 className="text-xl text-cyscom font-cyber mb-2">Welcome, {user?.username || 'Lead'}!</h2>
              <p className="text-gray-400">As a lead, you have access to update content and manage the website.</p>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg mb-8">
              <h3 className="text-lg text-cyscom font-cyber mb-4">Manage Leaderboard</h3>
              <p className="text-gray-400 mb-4">You can update the leaderboard content from the leaderboard page.</p>
              <Link to="/leaderboard">
                <button 
                  className="bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
                >
                  Go to Leaderboard
                </button>
              </Link>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg text-cyscom font-cyber mb-4">Website Content</h3>
              {isEditing ? (
                <div>
                  <textarea 
                    className="w-full h-40 bg-gray-700 text-cyscom p-2 rounded mb-4 font-mono"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Enter content here..."
                  />
                  <div className="flex space-x-2">
                    <button 
                      className="bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
                      onClick={handleSave}
                    >
                      Save
                    </button>
                    <button 
                      className="bg-gray-700 text-cyscom px-4 py-2 rounded font-cyber hover:bg-gray-600 transition"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-gray-400 mb-4">Update the website content by clicking the button below.</p>
                  <button 
                    className="bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Content
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
