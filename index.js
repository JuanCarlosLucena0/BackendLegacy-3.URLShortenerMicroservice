require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

const dns = require('dns'); //Módulo core de Node, resuelve nombres
const { URL } = require('url') // Clase global parsear URL, valida la sintaxis y separa hostname, protocol, pathname, etc.

const urlDatabase = {}; // mapa id -> original_url
let nextId = 1;         // id incremental para short_url

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use(express.urlencoded({ extended: false })); // lee bodies de formularios 

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// Acorta al URL
app.post('/api/shorturl', (req, res) => {
  const original = req.body.url;

  // validar formato básico de URL con constructor URL
  let parsed;
  try {
    parsed = new URL(original);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  // aceptar solo http(s)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // verificar que el hostname existe resolviéndolo con dns.lookup
  dns.lookup(parsed.hostname, (dnsErr) => {
    if (dnsErr) {
      return res.json({ error: 'invalid url' });
    }

    // si todo OK: guardar y devolver id
    const id = nextId++;
    urlDatabase[id] = original;
    res.json({ original_url: original, short_url: id });
  });
});

// Redirige a la URL original
app.get('/api/shorturl/:id', (req, res) => {
  const id = req.params.id;
  const original = urlDatabase[id];
  if (original) {
    return res.redirect(original);
  }
  res.json({ error: 'No short URL found for the given input' });
});


app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
