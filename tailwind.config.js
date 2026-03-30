/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  // darkMode: 'class' activa el modo oscuro mediante la clase "dark" en el elemento <html>
  // Tailwind genera variantes dark:* que solo aplican cuando <html class="dark"> está presente
  darkMode: 'class',
  theme: {
    extend: {},
  },
  plugins: [],
}
