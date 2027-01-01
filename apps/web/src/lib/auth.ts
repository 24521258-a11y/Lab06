import { initializeApp } from "@firebase/app";
import { localLab } from "./mode";
import { getAuth, connectAuthEmulator } from "@firebase/auth";
const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  appId: env.VITE_FIREBASE_APP_ID,
};
export const auth = localLab
  ? getAuth(initializeApp({ projectId: "demo-lab06", apiKey: "demo" }))
  : Object.values(config).every(Boolean)
    ? getAuth(initializeApp(config))
    : null;
if (localLab && auth)
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
