import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '8030', 10);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = path.join(__dirname, 'data', 'invoices');
const SETTINGS_FILE = path.join(__dirname, 'data', 'settings.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Default settings if file does not exist
if (!fs.existsSync(SETTINGS_FILE)) {
  const defaultSettings = {
    companyName: 'SENTINEL AWARDS & TROPHIES',
    companyReg: 'SSM: 202401038291 (1584140-T)',
    companyAddress: 'No. 18, Jalan Niaga Perdana 3/1, Kawasan Perindustrian Temasya, 40150 Shah Alam, Selangor',
    companyPhone: '+60 19-382 9102 / +60 3-5569 8201',
    companyEmail: 'sales@sentinelai.studio',
    companyWebsite: 'invoice.sentinelai.studio',
    bankName: 'Maybank Islamic Berhad',
    bankAccountNo: '5123 4567 8901',
    bankAccountHolder: 'SENTINEL AWARDS & TROPHIES ENTERPRISE',
    duitNowQrUrl: '',
    paymentTerms: 'Pesanan Kerajaan (LO/LPO/e-Perolehan KPM) diterima. Pelanggan Swasta/Individu: 50% deposit semasa pengesahan, baki 50% sebelum penghantaran.',
    leadTime: '5 hingga 7 hari bekerja selepas pengesahan reka bentuk (artwork).',
    defaultCurrency: 'RM',
    taxRate: 0,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2), 'utf-8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
};

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) { // 10MB limit
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        if (!body.trim()) {
          resolve({});
        } else {
          resolve(JSON.parse(body));
        }
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  // Health check API
  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      service: 'invoice.sentinelai.studio',
      app: 'SentinelInvoice',
      port: PORT,
      uptime: process.uptime(),
      time: new Date().toISOString(),
    });
  }

  // Get Settings API
  if (pathname === '/api/settings' && req.method === 'GET') {
    try {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      return sendJson(res, 200, JSON.parse(data));
    } catch (err) {
      return sendJson(res, 500, { success: false, error: 'Failed to read settings' });
    }
  }

  // Update Settings API
  if (pathname === '/api/settings' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const current = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
      const updated = {
        ...current,
        ...body,
        updatedAt: new Date().toISOString()
      };
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
      return sendJson(res, 200, { success: true, settings: updated });
    } catch (err) {
      return sendJson(res, 400, { success: false, error: err.message });
    }
  }

  // List all invoices API
  if (pathname === '/api/invoices' && req.method === 'GET') {
    try {
      const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
      const list = [];
      for (const file of files) {
        try {
          const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf-8');
          const doc = JSON.parse(raw);
          list.push({
            id: doc.id || file.replace('.json', ''),
            invoiceNumber: doc.invoiceNumber || 'INV-UNKNOWN',
            docType: doc.docType || 'quotation',
            customerName: doc.customerName || doc.schoolName || 'Pelanggan Am',
            customerOrg: doc.customerOrg || doc.schoolName || '',
            date: doc.date || doc.createdAt,
            total: doc.grandTotal || doc.total || 0,
            status: doc.status || 'draft',
            itemCount: Array.isArray(doc.items) ? doc.items.length : 0,
            updatedAt: doc.updatedAt || doc.createdAt
          });
        } catch (e) {
          // ignore corrupted file
        }
      }
      list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      return sendJson(res, 200, { success: true, invoices: list });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err.message });
    }
  }

  // Create new invoice API
  if (pathname === '/api/invoices' && req.method === 'POST') {
    try {
      const data = await parseJsonBody(req);
      const id = data.id || ('inv_' + crypto.randomBytes(4).toString('hex'));
      const timestamp = new Date().toISOString();
      
      const record = {
        ...data,
        id,
        createdAt: data.createdAt || timestamp,
        updatedAt: timestamp,
      };

      const filePath = path.join(DATA_DIR, `${id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(record, null, 2), 'utf-8');

      return sendJson(res, 201, {
        success: true,
        id,
        invoiceNumber: record.invoiceNumber,
        createdAt: record.createdAt,
      });
    } catch (err) {
      console.error('Error creating invoice:', err);
      return sendJson(res, 400, { success: false, error: err.message || 'Invalid request' });
    }
  }

  // Get single invoice API
  const singleMatch = pathname.match(/^\/api\/invoices\/([a-zA-Z0-9_\-]+)$/);
  if (singleMatch) {
    const id = singleMatch[1];
    const filePath = path.join(DATA_DIR, `${id}.json`);

    if (req.method === 'GET') {
      if (!fs.existsSync(filePath)) {
        return sendJson(res, 404, { success: false, error: 'Invoice not found' });
      }
      try {
        const raw = fs.readFileSync(filePath, 'utf-8');
        return sendJson(res, 200, { success: true, invoice: JSON.parse(raw) });
      } catch (err) {
        return sendJson(res, 500, { success: false, error: 'Error reading invoice' });
      }
    }

    if (req.method === 'PUT') {
      try {
        const data = await parseJsonBody(req);
        let existing = {};
        if (fs.existsSync(filePath)) {
          existing = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        }
        const updated = {
          ...existing,
          ...data,
          id,
          updatedAt: new Date().toISOString()
        };
        fs.writeFileSync(filePath, JSON.stringify(updated, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, invoice: updated });
      } catch (err) {
        return sendJson(res, 400, { success: false, error: err.message });
      }
    }

    if (req.method === 'DELETE') {
      if (!fs.existsSync(filePath)) {
        return sendJson(res, 404, { success: false, error: 'Invoice not found' });
      }
      try {
        fs.unlinkSync(filePath);
        return sendJson(res, 200, { success: true, message: 'Invoice deleted' });
      } catch (err) {
        return sendJson(res, 500, { success: false, error: 'Error deleting invoice' });
      }
    }
  }

  // Serve static files from PUBLIC_DIR
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = '/index.html';
  }

  let filePath = path.join(PUBLIC_DIR, safePath);

  // Check if file exists
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500 Server Error');
      }
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    });
    res.end(content);
  });
});

// Process signal handling
process.on('SIGTERM', () => {
  console.log('[InvoiceServer] SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('[InvoiceServer] Server closed.');
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 4000);
});

process.on('SIGINT', () => {
  console.log('[InvoiceServer] SIGINT received, shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 4000);
});

server.listen(PORT, HOST, () => {
  console.log(`[InvoiceServer] Sentinel Invoice service running at http://${HOST}:${PORT}`);
  console.log(`[InvoiceServer] Production URL: https://invoice.sentinelai.studio`);
  console.log(`[InvoiceServer] Data directory: ${DATA_DIR}`);
});
