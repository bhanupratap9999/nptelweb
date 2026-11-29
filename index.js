const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;
const users = require('./public/users.json');

// Middleware to serve static files

app.use((req, res, next) => {
    const host = req.hostname.toLowerCase();
    if (host === 'nptelacs.in' || host === 'www.nptelacs.in') {
        return res.redirect(301, `https://beta.nptelacs.in${req.originalUrl}`);
    }
    next();
});
app.use(express.static(path.join(__dirname, 'Assets')));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.json());

app.get('/', (req, res) => {
  res.render('index');
});

app.get('/B2C', (req, res) => {
  res.render('login');
});

app.get('/login', (req, res) => {
  res.render('main');
});

app.post('/verify', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    res.json({ tokens: user.tokens, name: user.name, username: user.username });
  } else {
    res.status(401).send('Unauthorized');
  }
});

app.get('/NOC/NOC25/SEM1/Ecertificates/106/noc25-cs11/Course/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'public', filename);
  res.sendFile(filePath, err => {
    if (err) {
      res.status(404).send('File not found');
    }
  });
});

// Route to handle the verification page
app.get('/noc/Ecertificate', (req, res) => {
    const certId = req.query.q;

    if (!certId) {
        return res.status(400).send("Missing certificate ID");
    }

    // Attempt to map the token value to the new filename format
    let mappedId = certId;
    for (const user of users) {
        const token = user.tokens.find(t => t.value === certId);
        if (token) {
            const sanitizedCourseName = token.name.toLowerCase().replace(/\s+/g, '');
            mappedId = `${user.username}-${sanitizedCourseName}`;
            break;
        }
    }

    // Render button page with the resolved ID
    res.render('test', { certId: mappedId });
});

app.get('/verify/:id',(req,res)=>{
  const filePath = path.join(__dirname, 'public', 'verify.html');
  res.sendFile(filePath, err => {
    if (err) {
      res.status(404).send('File not found');
    }
  });
})

app.get('/datamap.json',(req,res)=>{
  const filePath = path.join(__dirname, 'public', 'datamap.json');
  res.sendFile(filePath, err => {
    if (err) {
      res.status(404).send('File not found');
    }
  });
})

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
