import fetch from 'node-fetch';

(async () => {
  try {
    const r = await fetch('http://localhost:3000');
    console.log('status', r.status);
    const text = await r.text();
    console.log(text);
  } catch (e) {
    console.error('fetch error', e);
  }
})();
