import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    // Standard-URL für lokale Entwicklung
    const frontendUrl = env.FRONTEND_SERVER_URL || 'http://localhost:3000';

    // Port aus URL extrahieren, ansonsten 3000
    const portMatch = frontendUrl.match(/:(\d+)/);
    const port = portMatch ? Number(portMatch[1]) : 3000;

    return {
        plugins: [react()],
        server: {
            port: port,
            // https: true
        },
        build: {
            sourcemap: true,
        },
    };
});
