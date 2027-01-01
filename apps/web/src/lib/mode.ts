export const localLab =
  import.meta.env.DEV &&
  import.meta.env.VITE_LAB_LOCAL === "true" &&
  location.hostname === "127.0.0.1";
