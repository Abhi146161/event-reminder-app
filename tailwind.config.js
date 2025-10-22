/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}", // ✅ for Next.js App Router
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 🔹 Custom gradients and animations
      backgroundImage: {
        'gradient-main': 'linear-gradient(to right, #7F00FF, #E100FF)',
        'gradient-sunset': 'linear-gradient(to right, #ff9966, #ff5e62)',
        'gradient-ocean': 'linear-gradient(to right, #43cea2, #185a9d)',
      },

      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },

      animation: {
        'fade-in': 'fadeIn 0.6s ease-in-out forwards',
        'float': 'float 3s ease-in-out infinite',
      },

      boxShadow: {
        'glow': '0 0 15px rgba(255,255,255,0.3)',
      },
    },
  },
  plugins: [],
};
