const https = require('https');

https.get('https://www.drstraders.in', (res) => {
  let chunks = [];
  res.on('data', (d) => chunks.push(d));
  res.on('end', () => {
    const buf = Buffer.concat(chunks);
    const str = buf.toString('utf8');
    console.log('Total HTML size:', buf.length, 'bytes');

    // Count occurrences of base64
    let count = 0;
    let totalBase64Bytes = 0;
    let regex = /data:image\/[a-zA-Z]+;base64,([A-Za-z0-9+/=]+)/g;
    let match;
    while ((match = regex.exec(str)) !== null) {
      count++;
      totalBase64Bytes += match[0].length;
      console.log(`Base64 #${count}: length = ${match[0].length} bytes (~${(match[0].length / 1024 / 1024).toFixed(2)} MB)`);
    }
    console.log(`Total base64 images: ${count}, total size: ${totalBase64Bytes} bytes (~${(totalBase64Bytes / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Remaining HTML without base64: ${buf.length - totalBase64Bytes} bytes (~${((buf.length - totalBase64Bytes) / 1024).toFixed(2)} KB)`);
  });
}).on('error', (e) => console.error(e.message));
