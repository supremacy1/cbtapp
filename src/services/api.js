import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const TOKEN_KEY = 'auth_token';
export const PROFILE_KEY = 'user_profile';

const API_HOST = '192.168.18.3';

const api = axios.create({
  baseURL: `http://${API_HOST}:5000/api`,
});

api.interceptors.request.use(async config => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function saveSession(token, user) {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [PROFILE_KEY, JSON.stringify(user)],
  ]);
}

export async function getSavedProfile() {
  const profile = await AsyncStorage.getItem(PROFILE_KEY);
  return profile ? JSON.parse(profile) : null;
}

export async function saveProfile(profile) {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function clearSession() {
  await AsyncStorage.multiRemove([TOKEN_KEY, PROFILE_KEY]);
}

export default api;