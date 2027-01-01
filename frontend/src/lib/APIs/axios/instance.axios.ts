import axios from "axios";

// untuk production, isi VITE_API_URL di file .env
const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

const instance = axios.create({
  baseURL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    head: "application/json",
  },
});

export default instance;
