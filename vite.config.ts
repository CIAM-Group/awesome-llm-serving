import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.GITHUB_ACTIONS && repositoryName ? `/${repositoryName}/` : '/'

export default defineConfig({
  base,
  define: { 'import.meta.env.VITE_REPOSITORY': JSON.stringify(process.env.GITHUB_ACTIONS ? process.env.GITHUB_REPOSITORY : '') },
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: true,
  },
})
