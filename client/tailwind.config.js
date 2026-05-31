/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f0f8ff",
          500: "#2563EB",
          900: "#0F172A",
        },
        secondary: "#0F172A",
        accent: "#38BDF8",
        success: "#22C55E",
        warning: "#F59E0B",
        error: "#EF4444",
        background: "#F8FAFC",
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "sans-serif"],
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #2563EB 0%, #0F172A 100%)",
      },
    },
  },
  plugins: [],
};
