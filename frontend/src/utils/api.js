import axios from 'axios';

// Base URL for API requests
const API_URL = '/api';

// Leaderboard API
export const fetchLeaderboard = async () => {
  try {
    const response = await axios.get(`${API_URL}/leaderboard`);
    return response.data;
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    throw error;
  }
};

// Authentication API
export const loginUser = async (username, password) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, { username, password });
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await axios.post(`${API_URL}/auth/logout`);
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

export const checkAuthStatus = async () => {
  try {
    const response = await axios.get(`${API_URL}/auth/status`);
    return response.data;
  } catch (error) {
    console.error('Auth check error:', error);
    throw error;
  }
};

// Content Management API (for leads)
export const updateContent = async (contentData) => {
  try {
    const response = await axios.post(`${API_URL}/content/update`, contentData);
    return response.data;
  } catch (error) {
    console.error('Content update error:', error);
    throw error;
  }
};

export const updateLeaderboard = async (leaderboardData) => {
  try {
    const response = await axios.post(`${API_URL}/leaderboard/update`, leaderboardData);
    return response.data;
  } catch (error) {
    console.error('Leaderboard update error:', error);
    throw error;
  }
};