import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Discord proxy plugin to forward webhooks server-side without CORS limitations
function discordWebhookProxyPlugin(): Plugin {
  return {
    name: 'discord-webhook-proxy',
    configureServer(server) {
      server.middlewares.use('/api/discord-notify', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });

        req.on('end', async () => {
          try {
            const parsed = JSON.parse(body || '{}');
            const webhookUrl =
              parsed.webhookUrl ||
              'https://discord.com/api/webhooks/1554463053993615441/2Icd0rMbN1rtHGPc7ucGZcshff4alhsCkr-gqoPtrK28P3LHzFImvNSBUQG1FuSpCqBO';

            const payload = parsed.payload;

            const discordResponse = await fetch(webhookUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });

            if (discordResponse.ok) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, status: discordResponse.status }));
            } else {
              const errorText = await discordResponse.text();
              res.statusCode = discordResponse.status;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: errorText }));
            }
          } catch (err: unknown) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            const msg = err instanceof Error ? err.message : String(err);
            res.end(JSON.stringify({ success: false, error: msg }));
          }
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), discordWebhookProxyPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
