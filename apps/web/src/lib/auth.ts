import { initializeApp } from "@firebase/app";
import { getAuth } from "@firebase/auth";
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  appId: env.VITE_FIREBASE_APP_ID,
};
export const auth = Object.values(config).every(Boolean)
  ? getAuth(initializeApp(config))
  : null;
