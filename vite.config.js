import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En GitHub Pages la app vive en /Enrolla2/. En local, en la raíz.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Enrolla2/' : '/',
  plugins: [react(), tailwindcss()],
}))
