import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#197CCD",
          50: "#E6F2FF",
          100: "#CCE5FF",
          200: "#99CCFF",
          300: "#66B2FF",
          400: "#3399FF",
          500: "#197CCD",
          600: "#1567A8",
          700: "#115283",
          800: "#0D3E5E",
          900: "#092A39",
        },
        secondary: {
          DEFAULT: "#FFA800",
          50: "#FFF7E6",
          100: "#FFEFCC",
          200: "#FFDF99",
          300: "#FFCF66",
          400: "#FFBF33",
          500: "#FFA800",
          600: "#E69500",
          700: "#CC8400",
          800: "#B37300",
          900: "#996200",
        },
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [
    // Plugin akan ditambahkan setelah diinstall
  ],
}
export default config