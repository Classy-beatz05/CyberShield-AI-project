/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#73976A",
          light: "#8CAF82",
          dark: "#5E7D56",
        },
        secondary: {
          DEFAULT: "#677E61",
          light: "#7F9678",
          dark: "#51624C",
        },
        accent: {
          DEFAULT: "#BD4444",
          light: "#D25F5F",
          dark: "#9B3535",
        },
        cream: {
          DEFAULT: "#F1DEC4",
          light: "#F8ECDC",
          dark: "#E4CBA6",
        },
        ink: {
          DEFAULT: "#1E2620",
          light: "#2C3A2F",
        },
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 32, 0.12)",
        "glass-lg": "0 20px 50px -12px rgba(31, 38, 32, 0.25)",
        glow: "0 0 24px rgba(115, 151, 106, 0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "slide-up": "slideUp 0.5s ease-out forwards",
        float: "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        scan: "scan 2.5s linear infinite",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: { "0%": { opacity: 0, transform: "translateY(16px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        float: { "0%, 100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-14px)" } },
        scan: { "0%": { transform: "translateY(-100%)" }, "100%": { transform: "translateY(100%)" } },
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
