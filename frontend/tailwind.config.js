import { createRequire } from 'module';

const require = createRequire(import.meta.url);

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0f172a', // slate-900 feel
        accent: "#0ea5a3", // your button color (blue)
      }
    },
  },
  plugins: [],
};
