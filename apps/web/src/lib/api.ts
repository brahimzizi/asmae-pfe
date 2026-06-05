import axios from 'axios';

/** Client HTTP centralisé vers l'API Express. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000',
  timeout: 10_000,
});
