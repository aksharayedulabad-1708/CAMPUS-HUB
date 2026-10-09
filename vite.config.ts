import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { handleAiRequest } from './server/aiService.ts'
import { handleVenueRequest } from './server/venueService.ts'

function apiBackendPlugin(): Plugin {
  return {
    name: 'campushub-api-backend',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/ai')) {
          try {
            const handled = await handleAiRequest(req, res);
            if (handled) return;
          } catch (e) {
            console.error('Error handling AI request:', e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Internal AI Server Error' }));
            return;
          }
        }
        if (req.url && req.url.startsWith('/api/venues')) {
          try {
            const handled = await handleVenueRequest(req, res);
            if (handled) return;
          } catch (e) {
            console.error('Error handling venue request:', e);
            res.statusCode = 500;
            res.end(JSON.stringify({ error: 'Internal Venue Server Error' }));
            return;
          }
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiBackendPlugin()],
})
