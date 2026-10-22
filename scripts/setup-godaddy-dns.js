/**
 * GoDaddy DNS Auto-Configurator for drstraders.in
 * Usage: node scripts/setup-godaddy-dns.js <API_KEY> <API_SECRET>
 */

const https = require('https');

const apiKey = process.argv[2] || process.env.GODADDY_API_KEY;
const apiSecret = process.argv[3] || process.env.GODADDY_API_SECRET;
const domain = 'drstraders.in';

if (!apiKey || !apiSecret) {
  console.error('❌ Error: GoDaddy API Key and Secret are required.');
  console.log('Usage: node scripts/setup-godaddy-dns.js <API_KEY> <API_SECRET>');
  console.log('You can generate a free Production Key at: https://developer.godaddy.com/keys');
  process.exit(1);
}

const records = [
  {
    type: 'A',
    name: '@',
    data: '76.76.21.21',
    ttl: 3600,
  },
  {
    type: 'CNAME',
    name: 'www',
    data: 'cname.vercel-dns.com',
    ttl: 3600,
  },
];

console.log(`📡 Connecting to GoDaddy API for domain: ${domain}...`);

const data = JSON.stringify(records);

const options = {
  hostname: 'api.godaddy.com',
  port: 443,
  path: `/v1/domains/${domain}/records`,
  method: 'PATCH',
  headers: {
    'Authorization': `sso-key ${apiKey}:${apiSecret}`,
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data),
  },
};

const req = https.request(options, (res) => {
  let responseBody = '';
  res.on('data', (chunk) => { responseBody += chunk; });
  res.on('end', () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      console.log('✅ SUCCESS! GoDaddy DNS records for drstraders.in have been updated automatically!');
      console.log('   - A record: @ -> 76.76.21.21');
      console.log('   - CNAME record: www -> cname.vercel-dns.com');
      console.log('🎉 Your site will be live at https://www.drstraders.in in a few minutes!');
    } else {
      console.error(`❌ GoDaddy API Error (${res.statusCode}):`, responseBody);
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Request error:', e.message);
});

req.write(data);
req.end();
