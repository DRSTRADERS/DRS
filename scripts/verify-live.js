const https = require('https');

function checkUrl(url, expected, notExpected) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        console.log(`\nChecking URL: ${url}`);
        console.log(`Status: ${res.statusCode}`);
        if (expected) {
          expected.forEach((txt) => {
            console.log(`  Expected "${txt}": ${data.includes(txt) ? 'PASS' : 'FAIL'}`);
          });
        }
        if (notExpected) {
          notExpected.forEach((txt) => {
            console.log(`  Should NOT contain "${txt}": ${!data.includes(txt) ? 'PASS' : 'FAIL (found)'}`);
          });
        }
        resolve();
      });
    });
  });
}

async function main() {
  await checkUrl('https://drstraders.in/clothes?subcategory=pant', ['Refreshing Stock', 'Pant'], ['PINK KUBERA']);
  await checkUrl('https://drstraders.in/clothes?subcategory=saree', ['PINK KUBERA', 'Saree'], ['Refreshing Stock']);
  await checkUrl('https://drstraders.in/coconut-products?subcategory=cocopeat-powder', ['Refreshing Stock', 'Cocopeat Powder'], []);
  await checkUrl('https://drstraders.in/coconut-products?subcategory=cocopeat-bricks', ['Cocopeat 5KG', 'Cocopeat Bricks'], ['Refreshing Stock']);
}

main();
