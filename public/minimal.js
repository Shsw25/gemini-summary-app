import express from 'express';
import http from 'http';

const app = express();
app.get('/', (req, res) => {
  console.log('minimal app received request', req.method, req.url);
  res.send('hello');
});

app.listen(3001, () => {
  console.log('minimal listening');
  http.get('http://localhost:3001', (resp) => {
    console.log('minimal self status', resp.statusCode);
    let body='';
    resp.on('data',c=> body+=c);
    resp.on('end', ()=>{
      console.log('minimal body', body);
      process.exit(0);
    });
  }).on('error',e=>{console.error('minimal error',e);process.exit(1);});
});
