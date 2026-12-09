require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const paginas = require('./routes/paginas');

const rotas = require('./routes');
const { naoEncontrado, tratarErros } = require('./middlewares/erros');

const app = express();
const PRODUCAO = process.env.NODE_ENV === 'production';
const PORTA = process.env.PORT || 3000;

if (PRODUCAO && !process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET não definido (obrigatório com NODE_ENV=production).');
  process.exit(1);
}
const segredo = process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex');

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

if (PRODUCAO) app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.use(session({
  name: 'zaga.sid',
  secret: segredo,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: PRODUCAO,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
}));

app.get('/validacoes.js',  (req, res) => res.sendFile(path.join(__dirname, 'validacoes.js')));
app.get('/formularios.js', (req, res) => res.sendFile(path.join(__dirname, 'formularios.js')));

app.use(paginas);

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', rotas);
app.use('/api', naoEncontrado);
app.use(tratarErros);

if (require.main === module) {
  app.listen(PORTA, () => console.log(`Servidor rodando em http://localhost:${PORTA}`));
}

module.exports = app;
