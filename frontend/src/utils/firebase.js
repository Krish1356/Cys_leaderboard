import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, set, update, remove } from 'firebase/database';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import firebaseConfig from '../firebase-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);

// Leaderboard functions
export const fetchLeaderboardData = async (act) => {
  try {
    const leaderboardRef = ref(database, `vitcc/owasp/leaderboard-act${act}`);
    const snapshot = await get(leaderboardRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      // Convert to array and sort by rating
      const users = Object.values(data).sort((a, b) => b.Rating - a.Rating);
      
      // Filter into cabinet and members
      const cabinet = users.filter(
        member => member.Rating >= 5000 && member.Name.toLowerCase() !== 'testing'
      );
      
      const members = users.filter(
        member => member.Rating < 5000 && member.Name.toLowerCase() !== 'testing'
      );
      
      // Assign images based on rank
      members.forEach((member, i) => {
        if (i < 1) member.Image = "platinum-3";
        else if (i < 3) member.Image = "platinum-2";
        else if (i < 8) member.Image = "gold-3";
        else if (i < 12) member.Image = "gold-2";
        else if (i <= 25) member.Image = "silver-3";
        else if (i <= 40) member.Image = "silver-2";
        else member.Image = "bronze-1";
        
        if (member.Rating === 0) member.Image = "unranked";
      });
      
      return { cabinet, members };
    }
    return { cabinet: [], members: [] };
  } catch (error) {
    console.error('Error fetching leaderboard data:', error);
    throw error;
  }
};

export const fetchAllActs = async () => {
  try {
    // Hardcoding these values for now, but could fetch from a config in Firebase
    const CURRENT_ACT_YEAR = 2025;
    const END_ACT = 5;
    const START_ACT = 1;
    
    const acts = [];
    
    for (let i = END_ACT; i >= START_ACT; i--) {
      const actName = `ACT ${i} - ${CURRENT_ACT_YEAR - END_ACT + i}`;
      const { cabinet, members } = await fetchLeaderboardData(i);
      
      acts.push({
        num: i,
        name: actName,
        cabinet,
        members
      });
    }
    
    return acts;
  } catch (error) {
    console.error('Error fetching all acts:', error);
    throw error;
  }
};

// Auth functions
export const loginWithEmail = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    // Get user data including role from the database
    const userRef = ref(database, `users/${userCredential.user.uid}`);
    const snapshot = await get(userRef);
    
    if (snapshot.exists()) {
      const userData = snapshot.val();
      return {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        role: userData.role || 'viewer', // Default to viewer if no role specified
        username: userData.username || email.split('@')[0]
      };
    }
    
    // If no user data in database, create basic entry
    const defaultUserData = {
      role: 'viewer',
      username: email.split('@')[0]
    };
    
    await set(userRef, defaultUserData);
    
    return {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      ...defaultUserData
    };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

export const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      
      if (user) {
        try {
          // Get user data from database
          const userRef = ref(database, `users/${user.uid}`);
          const snapshot = await get(userRef);
          
          if (snapshot.exists()) {
            const userData = snapshot.val();
            resolve({
              uid: user.uid,
              email: user.email,
              role: userData.role || 'viewer',
              username: userData.username || user.email.split('@')[0]
            });
          } else {
            resolve({
              uid: user.uid,
              email: user.email,
              role: 'viewer',
              username: user.email.split('@')[0]
            });
          }
        } catch (error) {
          console.error('Error getting user data:', error);
          resolve(null);
        }
      } else {
        resolve(null);
      }
    }, reject);
  });
};

// For lead users to update content
export const updateLeaderboardEntry = async (act, userId, userData) => {
  try {
    const entryRef = ref(database, `vitcc/owasp/leaderboard-act${act}/${userId}`);
    await update(entryRef, userData);
    return true;
  } catch (error) {
    console.error('Error updating leaderboard entry:', error);
    throw error;
  }
};

export default {
  fetchLeaderboardData,
  fetchAllActs,
  loginWithEmail,
  logoutUser,
  getCurrentUser,
  updateLeaderboardEntry
};