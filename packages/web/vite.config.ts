import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
    build: { chunkSizeWarningLimit: 1000 },

    plugins: [react()],
    resolve: {
        alias: {
            '@herocardgame/shared': '../../shared',
            '@': path.resolve(import.meta.dirname, './src'),
        },
    },
});