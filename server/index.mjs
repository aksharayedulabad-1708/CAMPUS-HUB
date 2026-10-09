import http from 'http';
import { handleAiRequest } from '../src/server/aiService.ts';

const PORT = process.env.PORT || 5000;

const server = http.createServer(async (req, res) => {
  if (req.url && req.url.startsWith('/api/ai')) {
    try {
      const handled = await handleAiRequest(req, res);
      if (handled) return;
    } catch (err) {
      console.error('Server error handling AI request:', err);
      res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
      return;
    }
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`CampusHub AI Backend Server listening on http://localhost:${PORT}`);
});
