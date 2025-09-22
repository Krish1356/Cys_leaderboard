import React, { useState, useEffect } from 'react';
import { useAuth } from '../utils/AuthContext';
import { fetchAllActs, updateLeaderboardEntry } from '../utils/firebase';

// Update Member Modal Component
function UpdateMemberModal({ acts, selectedAct, onClose, onUpdate }) {
  const [memberType, setMemberType] = useState('members');
  const [selectedMember, setSelectedMember] = useState('');
  const [formData, setFormData] = useState({
    Name: '',
    Rating: 0,
    Contributions: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Get the current act members and cabinet
  const members = acts[selectedAct]?.members || [];
  const cabinet = acts[selectedAct]?.cabinet || [];

  // Handle form data changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'Name' ? value : parseInt(value, 10) || 0
    });
  };

  // Handle member selection
  const handleMemberSelect = (e) => {
    const memberId = e.target.value;
    setSelectedMember(memberId);
    
    if (memberId) {
      const list = memberType === 'members' ? members : cabinet;
      const member = list.find((m, i) => (memberType === 'members' ? i : m.Name) === (memberType === 'members' ? parseInt(memberId, 10) : memberId));
      
      if (member) {
        setFormData({
          Name: member.Name,
          Rating: member.Rating || 0,
          Contributions: member.Contributions || 0
        });
      }
    } else {
      setFormData({
        Name: '',
        Rating: 0,
        Contributions: 0
      });
    }
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!selectedMember) {
      setError('Please select a member to update');
      return;
    }
    
    if (!formData.Name) {
      setError('Name is required');
      return;
    }
    
    try {
      setLoading(true);
      
      const userId = memberType === 'members' 
        ? members[parseInt(selectedMember, 10)].userId || `member-${Date.now()}`
        : cabinet.find(m => m.Name === selectedMember)?.userId || `cabinet-${Date.now()}`;
      
      // Update in Firebase
      await updateLeaderboardEntry(acts[selectedAct].num, userId, {
        Name: formData.Name,
        Rating: formData.Rating,
        Contributions: formData.Contributions
      });
      
      setSuccess('Member updated successfully!');
      setTimeout(() => {
        onUpdate();
      }, 1500);
    } catch (error) {
      console.error('Error updating member:', error);
      setError('Failed to update member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show the modal with proper styling
  // We don't need to automatically show the modal anymore
  // as it will be controlled by the parent component

  return (
    <div className="bg-gray-900 p-6 rounded-lg shadow-xl w-full max-w-2xl mx-4">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-cyber text-cyscom">Update Member</h3>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-cyscom"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      
      {error && (
        <div className="bg-red-900 text-red-200 p-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-900 text-green-200 p-3 rounded mb-4">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Member Type</label>
          <div className="flex gap-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="memberType"
                value="members"
                checked={memberType === 'members'}
                onChange={() => {
                  setMemberType('members');
                  setSelectedMember('');
                  setFormData({ Name: '', Rating: 0, Contributions: 0 });
                }}
                className="form-radio h-5 w-5 text-cyscom"
              />
              <span className="ml-2 text-gray-300">Regular Member</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="memberType"
                value="cabinet"
                checked={memberType === 'cabinet'}
                onChange={() => {
                  setMemberType('cabinet');
                  setSelectedMember('');
                  setFormData({ Name: '', Rating: 0, Contributions: 0 });
                }}
                className="form-radio h-5 w-5 text-cyscom"
              />
              <span className="ml-2 text-gray-300">Cabinet Member</span>
            </label>
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Select Member</label>
          <select
            className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
            value={selectedMember}
            onChange={handleMemberSelect}
            required
          >
            <option value="">-- Select a member --</option>
            {memberType === 'members'
              ? members.map((member, index) => (
                  <option key={`member-${index}`} value={index}>
                    {member.Name} ({member.Rating} points)
                  </option>
                ))
              : cabinet.map((member, index) => (
                  <option key={`cabinet-${index}`} value={member.Name}>
                    {member.Name}
                  </option>
                ))
            }
          </select>
        </div>
        
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Name</label>
          <input
            type="text"
            name="Name"
            value={formData.Name}
            onChange={handleChange}
            className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Rating Points</label>
          <input
            type="number"
            name="Rating"
            value={formData.Rating}
            onChange={handleChange}
            className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
            min="0"
            required
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-cyscom font-cyber mb-2">Contributions</label>
          <input
            type="number"
            name="Contributions"
            value={formData.Contributions}
            onChange={handleChange}
            className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
            min="0"
            required
          />
        </div>
        
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-700 text-gray-300 px-4 py-2 rounded font-cyber hover:bg-gray-600 transition"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Member'}
          </button>
        </div>
      </form>
    </div>
  );
}

// Add Member Modal Component
function AddMemberModal({ act, onClose, onAdd }) {
  const [memberType, setMemberType] = useState('members');
  const [formData, setFormData] = useState({
    Name: '',
    Rating: 0,
    Contributions: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Handle form data changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'Name' ? value : parseInt(value, 10) || 0
    });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.Name) {
      setError('Name is required');
      return;
    }
    
    try {
      setLoading(true);
      
      const userId = memberType === 'members' 
        ? `member-${Date.now()}`
        : `cabinet-${Date.now()}`;
      
      // Add to Firebase
      await updateLeaderboardEntry(act, userId, {
        Name: formData.Name,
        Rating: memberType === 'cabinet' ? 5000 : formData.Rating,
        Contributions: memberType === 'cabinet' ? 9999 : formData.Contributions
      });
      
      setSuccess('Member added successfully!');
      setTimeout(() => {
        onAdd();
      }, 1500);
    } catch (error) {
      console.error('Error adding member:', error);
      setError('Failed to add member. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show the modal with proper styling
  // We don't need to automatically show the modal anymore
  // as it will be controlled by the parent component

  return (
    <div className="bg-gray-900 p-6 rounded-lg shadow-xl w-full max-w-2xl mx-4">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-cyber text-cyscom">Add New Member</h3>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-cyscom"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
      
      {error && (
        <div className="bg-red-900 text-red-200 p-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-900 text-green-200 p-3 rounded mb-4">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Member Type</label>
          <div className="flex gap-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="memberType"
                value="members"
                checked={memberType === 'members'}
                onChange={() => setMemberType('members')}
                className="form-radio h-5 w-5 text-cyscom"
              />
              <span className="ml-2 text-gray-300">Regular Member</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="memberType"
                value="cabinet"
                checked={memberType === 'cabinet'}
                onChange={() => setMemberType('cabinet')}
                className="form-radio h-5 w-5 text-cyscom"
              />
              <span className="ml-2 text-gray-300">Cabinet Member</span>
            </label>
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-cyscom font-cyber mb-2">Name</label>
          <input
            type="text"
            name="Name"
            value={formData.Name}
            onChange={handleChange}
            className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
            required
          />
        </div>
        
        {memberType === 'members' && (
          <>
            <div className="mb-4">
              <label className="block text-cyscom font-cyber mb-2">Rating Points</label>
              <input
                type="number"
                name="Rating"
                value={formData.Rating}
                onChange={handleChange}
                className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
                min="0"
                required
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-cyscom font-cyber mb-2">Contributions</label>
              <input
                type="number"
                name="Contributions"
                value={formData.Contributions}
                onChange={handleChange}
                className="bg-gray-800 text-gray-300 p-2 rounded w-full border border-gray-700"
                min="0"
                required
              />
            </div>
          </>
        )}
        
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-700 text-gray-300 px-4 py-2 rounded font-cyber hover:bg-gray-600 transition"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add Member'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Leaderboard() {
  const [selectedAct, setSelectedAct] = useState(0);
  const [leaderboardData, setLeaderboardData] = useState({ acts: [] });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const loadLeaderboardData = async () => {
      try {
        setLoading(true);
        const acts = await fetchAllActs();
        setLeaderboardData({ acts });
      } catch (error) {
        console.error('Error fetching leaderboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboardData();
  }, []);

  return (
    <div className="min-h-screen bg-dark">
      <div className="pt-10 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <img src="/static/images/logo.png" alt="Cyscom Logo" className="h-20 mx-auto mb-4" />
          <h1 className="text-5xl font-cyber text-cyscom font-bold mb-2">
            CYSCOM VITC
          </h1>
          <h2 className="text-xl text-gray-400 font-cyber">
            THE OFFICIAL LEADERBOARD OF CYSCOM VITC
          </h2>
        </div>

        {loading ? (
          <div className="text-center text-cyscom">
            <div className="animate-pulse text-2xl font-cyber">Loading leaderboard data...</div>
          </div>
        ) : leaderboardData.acts.length === 0 ? (
          <div className="text-center text-cyscom">
            <div className="text-2xl font-cyber">No leaderboard data available</div>
          </div>
        ) : (
          <div className="bg-gray-900 rounded-lg shadow-lg overflow-hidden">
            <div className="flex items-center justify-between bg-gray-800 p-4">
              <div className="flex items-center">
                <img
                  src="/static/images/immortal-badge.png"
                  alt="Immortal Badge"
                  className="h-8 w-8 mr-3"
                />
                <h2 className="text-cyscom text-xl font-cyber">CYSCOM LEADERBOARD</h2>
              </div>
              <div>
                <select
                  className="bg-gray-700 text-cyscom p-2 rounded border border-gray-600 font-cyber"
                  value={selectedAct}
                  onChange={(e) => setSelectedAct(parseInt(e.target.value))}
                >
                  {leaderboardData.acts.map((act, index) => (
                    <option key={act.num} value={index}>
                      {act.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-800">
                <thead>
                  <tr className="bg-gray-800">
                    <th className="px-6 py-3 text-left text-xs font-medium text-cyscom uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-cyscom uppercase tracking-wider" colSpan="2">
                      Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-cyscom uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-cyscom uppercase tracking-wider">
                      Contributions
                    </th>
                  </tr>
                </thead>

                {/* Cabinet Members */}
                <tbody className="bg-gray-900 divide-y divide-gray-800">
                  {leaderboardData.acts[selectedAct].cabinet.map((member, index) => (
                    <tr key={`cabinet-${index}`} className="hover:bg-gray-800">
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        #
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img src="/static/images/radiant.png" alt="Radiant" className="h-8" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        ∞
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        {member.Name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        ∞ Contributions
                      </td>
                    </tr>
                  ))}
                </tbody>

                {/* Divider */}
                <tbody className="bg-gray-800">
                  <tr>
                    <td colSpan="5" className="px-6 py-3 text-center text-cyscom font-cyber">
                      Members Leaderboard
                    </td>
                  </tr>
                </tbody>

                {/* Regular Members */}
                <tbody className="bg-gray-900 divide-y divide-gray-800">
                  {leaderboardData.acts[selectedAct].members.map((member, index) => (
                    <tr key={`member-${index}`} className="hover:bg-gray-800">
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img 
                          src={`/static/images/${member.Image}.png`} 
                          alt={member.Image} 
                          className="h-8" 
                          onError={(e) => {
                            console.log(`Failed to load image: ${member.Image}`);
                            e.target.src = "/static/images/unranked.png";
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        {member.Rating}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        {member.Name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-cyscom font-cyber">
                        {member.Contributions} Contributions
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {user?.role === 'lead' && (
          <div className="mt-8 bg-gray-900 rounded-lg p-4 shadow-lg">
            <h3 className="text-cyscom font-cyber text-xl mb-4">Admin Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <button 
                  className="w-full bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
                  onClick={() => {
                    const modal = document.getElementById('updateMemberModal');
                    modal.classList.remove('hidden');
                    modal.classList.add('flex');
                  }}
                >
                  Update Member
                </button>
              </div>
              <div>
                <button 
                  className="w-full bg-cyscom text-dark px-4 py-2 rounded font-cyber hover:bg-cyan-400 transition"
                  onClick={() => {
                    const modal = document.getElementById('addMemberModal');
                    modal.classList.remove('hidden');
                    modal.classList.add('flex');
                  }}
                >
                  Add New Member
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Update Member Modal */}
        <div id="updateMemberModal" className="hidden fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
          <UpdateMemberModal 
            acts={leaderboardData.acts} 
            selectedAct={selectedAct} 
            onClose={() => {
              const modal = document.getElementById('updateMemberModal');
              modal.classList.add('hidden');
              modal.classList.remove('flex');
            }}
            onUpdate={() => {
              const modal = document.getElementById('updateMemberModal');
              modal.classList.add('hidden');
              modal.classList.remove('flex');
              // Reload data
              const loadLeaderboardData = async () => {
                try {
                  setLoading(true);
                  const acts = await fetchAllActs();
                  setLeaderboardData({ acts });
                } catch (error) {
                  console.error('Error fetching leaderboard data:', error);
                } finally {
                  setLoading(false);
                }
              };
              loadLeaderboardData();
            }}
          />
        </div>
        
        {/* Add Member Modal */}
        <div id="addMemberModal" className="hidden fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
          <AddMemberModal 
            act={leaderboardData.acts[selectedAct]?.num || 1}
            onClose={() => {
              const modal = document.getElementById('addMemberModal');
              modal.classList.add('hidden');
              modal.classList.remove('flex');
            }}
            onAdd={() => {
              const modal = document.getElementById('addMemberModal');
              modal.classList.add('hidden');
              modal.classList.remove('flex');
              // Reload data
              const loadLeaderboardData = async () => {
                try {
                  setLoading(true);
                  const acts = await fetchAllActs();
                  setLeaderboardData({ acts });
                } catch (error) {
                  console.error('Error fetching leaderboard data:', error);
                } finally {
                  setLoading(false);
                }
              };
              loadLeaderboardData();
            }}
          />
        </div>
      </div>
    </div>
  );
}