import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const name = 'Console TenderPipeline';
const version = '3.0.0';
const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);

const tenders = [
    {
        id: 1,
        title: 'Software Development Services',
        organization: 'Example Technology Office',
        value: '$2,500,000',
        deadline: '2025-09-15',
        status: 'active',
        matchScore: 92,
        priority: 'high'
    },
    {
        id: 2,
        title: 'Digital Infrastructure Upgrade',
        organization: 'Sample City Council',
        value: '$1,800,000',
        deadline: '2025-09-22',
        status: 'active',
        matchScore: 87,
        priority: 'medium'
    },
    {
        id: 3,
        title: 'Data Analytics Platform',
        organization: 'Demo Health Authority',
        value: '$950,000',
        deadline: '2025-10-01',
        status: 'active',
        matchScore: 78,
        priority: 'medium'
    }
];

app.disable('x-powered-by');
app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'"
    ].join('; '));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
});

app.use('/styles', express.static(path.join(root, 'styles')));
app.use('/js', express.static(path.join(root, 'js')));
app.use('/vendor/inter', express.static(path.join(root, 'node_modules', '@fontsource', 'inter')));
app.use('/vendor/playfair', express.static(path.join(root, 'node_modules', '@fontsource', 'playfair-display')));
app.get('/vendor/feather.min.js', (req, res) => {
    res.sendFile(path.join(root, 'node_modules', 'feather-icons', 'dist', 'feather.min.js'));
});
app.get('/favicon.ico', (req, res) => res.sendStatus(204));

app.get(['/', '/app', '/index.html'], (req, res) => res.sendFile(path.join(root, 'index.html')));
app.get(['/login', '/login.html'], (req, res) => res.sendFile(path.join(root, 'login.html')));
app.get(['/register', '/register.html'], (req, res) => res.sendFile(path.join(root, 'register.html')));

app.get('/api/health', (req, res) => res.json({ status: 'healthy', version, mode: 'mock' }));
app.get('/api/config', (req, res) => res.json({ appName: name, version, mode: 'mock' }));
app.get('/api/init', (req, res) => res.json({ success: true }));
app.get('/api/tenders', (req, res) => res.json({ tenders, total: tenders.length }));

const server = app.listen(port, host, () => {
    console.log(`${name} is running at http://${host}:${server.address().port}`);
});
