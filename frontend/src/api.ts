import axios from 'axios';

const API_URL = 'http://localhost:3001';

export const api = {
  generate: async (skills: any[], weights: any) => {
    const response = await axios.post(`${API_URL}/generate`, { skills, weights });
    return response.data;
  },
  compile: async (visual: any) => {
    const response = await axios.post(`${API_URL}/compile`, { visual });
    return response.data;
  },
  save: async (visual: any, machine: any) => {
    const response = await axios.post(`${API_URL}/save`, { visual, machine });
    return response.data;
  },
  listModels: async () => {
    const response = await axios.get(`${API_URL}/models`);
    return response.data;
  },
  loadModel: async (filename: string) => {
    const response = await axios.get(`${API_URL}/model/${filename}`);
    return response.data;
  }
};
