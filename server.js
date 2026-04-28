const http = require('http');
const fs = require('fs');
const path = require('path');
const querystring = require('querystring');

const server = http.createServer((req, res) => {
  if (req.method === 'GET') {
    // Serve CSS file
    if (req.url === '/style.css') {
      try {
        const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/css' });
        res.end(css);
      } catch (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('CSS file not found');
      }
      return;
    }

    // Serve HTML form
    try {
      const formHtml = fs.readFileSync(path.join(__dirname, 'protectaccess.html'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(formHtml);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Error: protectaccess.html not found in project folder.');
    }
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const data = querystring.parse(body);
      const name = data.name || '';
      const password = data.pw || '';
      const idNumber = data.IDnumber || '';

      // Validation rules
      const nameValid = name.trim() !== '' && !/^\d+$/.test(name);
      const passwordValid = password.length >= 10 &&
                            /[A-Za-z]/.test(password) &&
                            /\d/.test(password);
      const idStripped = idNumber.replace(/-/g, '');
      const idValid = /^\d{12}$/.test(idStripped) && !/\./.test(idNumber);

      const allValid = nameValid && passwordValid && idValid;

      const maskedPassword = '*'.repeat(password.length);
      const cleanId = idStripped;

      const heading = allValid ? 'Successful' : 'Access Denied Invalid Data';
      const colour = allValid ? 'green' : 'red';
      const resultLine = `${name}, ${maskedPassword}, ${cleanId}`;

      fs.writeFileSync(path.join(__dirname, 'accessresults.txt'),
        `${heading}\n${resultLine}`
      );

      const formHtml = fs.readFileSync(path.join(__dirname, 'protectaccess.html'), 'utf8');
      const resultsContent = fs.readFileSync(path.join(__dirname, 'accessresults.txt'), 'utf8');

      const outputPage = `<!DOCTYPE html>
<html>
<head>
  <title>Result</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${formHtml}
<h1 style="color:${colour};">${heading}</h1>
<p>${resultLine}</p>
<pre>${resultsContent}</pre>
</body>
</html>`;

      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(outputPage);
    });
  }
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
