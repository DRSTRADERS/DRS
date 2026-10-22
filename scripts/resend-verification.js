const https = require('https');

const token = process.argv[2] || process.env.GODADDY_PAT;

if (!token) {
  console.log('Usage: node scripts/resend-verification.js <GODADDY_PAT>');
  process.exit(1);
}

const req = https.request({
  hostname: 'api.godaddy.com',
  port: 443,
  path: '/v1/domains/drstraders.in/verifyRegistrantEmail',
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Content-Length': 0,
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('HTTP Status:', res.statusCode);
    console.log('Response:', body);
  });
});

req.on('error', (e) => {
  console.error('Request error:', e.message);
});

req.end();
