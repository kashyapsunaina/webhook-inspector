
const express = require('express');
const crypto = require('crypto');

const app = express();
const PORT = 3000;

const sessions = new Map();


// Generate webhook URL
app.post('/api/generate', (req, res) => {
    const sessionId = crypto.randomUUID();

    sessions.set(sessionId, {
        requests: [],
        lastActivity: Date.now(),
        clients: []
    });

    res.json({
        message: 'Webhook URL generated successfully',
        sessionId,
        webhookUrl: `http://localhost:${PORT}/api/inspect/${sessionId}`
    });
});

// Receive all HTTP requests
app.all('/api/inspect/:sessionId', express.raw({
    type: () => true,
    limit: '1mb'
}), (req, res) => {

    const session = sessions.get(req.params.sessionId);

    if (!session) {
        return res.status(404).json({ error: 'Session not found' });
    }

    const rawBody = req.body ? req.body.toString('utf8') : '';
    const contentType = req.headers['content-type'] || '';

    let parsedBody = null;

    if (contentType.includes('application/json')) {
        try {
            parsedBody = JSON.parse(rawBody);
        } catch (error) {
            parsedBody = null;
        }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
        parsedBody = Object.fromEntries(new URLSearchParams(rawBody));
    }

    const requestData = {
        id: crypto.randomUUID(),
        method: req.method,
        headers: req.headers,
        query: req.query,
        rawBody,
        parsedBody,
        timestamp: new Date()
    };

    session.requests.push(requestData);

    if (session.requests.length > 20) {
        session.requests.shift();
    }

    session.lastActivity = Date.now();

    // Send new request to connected dashboards
    session.clients.forEach(client => {
        client.write(`data: ${JSON.stringify(requestData)}\n\n`);
    });

    res.json({ message: 'Request received successfully' });
});

// Get request history
app.get('/api/requests/:sessionId', (req, res) => {
    const session = sessions.get(req.params.sessionId);

    if (!session) {
        return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
        sessionId: req.params.sessionId,
        totalRequests: session.requests.length,
        requests: session.requests
    });
});

// Live updates using Server-Sent Events
app.get('/api/events/:sessionId', (req, res) => {
    const session = sessions.get(req.params.sessionId);

    if (!session) {
        return res.status(404).json({ error: 'Session not found' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
res.flushHeaders();
res.write(': connected\n\n');
    session.clients.push(res);

    req.on('close', () => {
        session.clients = session.clients.filter(client => client !== res);
    });
});

// Delete inactive sessions after 15 minutes
setInterval(() => {
    const now = Date.now();

    for (const [id, session] of sessions) {
        if (now - session.lastActivity > 15 * 60 * 1000) {
            session.clients.forEach(client => client.end());
            sessions.delete(id);
        }
    }
}, 60 * 1000);

// Serve frontend
app.use(express.static('public'));

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
