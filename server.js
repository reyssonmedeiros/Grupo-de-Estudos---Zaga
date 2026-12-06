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

// Em produção o segredo da sessão é obrigatório: com um valor previsível
// qualquer pessoa poderia forjar o cookie de sessão de outro usuário.
if (PRODUCAO && !process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET não definido (obrigatório com NODE_ENV=production).');
  process.exit(1);
}
// Em desenvolvimento, um segredo aleatório por execução: funciona, mas as
// sessões deixam de valer a cada reinício (defina SESSION_SECRET no .env p/ evitar).
const segredo = process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex');

app.disable('x-powered-by');
// Atrás de proxy reverso (Nginx, Render, Heroku...), o Express só enxerga HTTPS —
// e só emite cookie `secure` — se confiar no cabeçalho X-Forwarded-Proto.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

if (PRODUCAO) app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));
// Aceita também <form> HTML tradicional (application/x-www-form-urlencoded),
// para que os formulários possam apontar para a API no futuro.
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.use(session({
  name: 'zaga.sid',
  secret: segredo,
  resave: false,
  saveUninitialized: false,   // só cria cookie quando há login (evita cookie p/ visitante anônimo)
  cookie: {
    httpOnly: true,           // JavaScript do navegador não lê o cookie (mitiga roubo via XSS)
    sameSite: 'lax',          // não é enviado em POSTs vindos de outros sites (mitiga CSRF)
    secure: PRODUCAO,         // em produção só trafega por HTTPS
    maxAge: 1000 * 60 * 60 * 24 * 7,
  },
  // ATENÇÃO: sem `store`, as sessões ficam na memória do processo — aceitável
  // em desenvolvimento, mas somem a cada reinício e vazam memória em produção.
  // Para produção, troque por um store persistente (ex.: express-mysql-session).
}));

// validacoes.js e formularios.js são scripts de NAVEGADOR que moram na raiz do
// projeto, mas os HTMLs os carregam como <script src="validacoes.js"> (ou seja,
// /validacoes.js). Servimos só esses dois arquivos, por caminho explícito, sem
// mexer na camada de visão. Não usamos express.static(__dirname) de propósito:
// isso exporia .env, .git e todo o código-fonte.
app.get('/validacoes.js',  (req, res) => res.sendFile(path.join(__dirname, 'validacoes.js')));
app.get('/formularios.js', (req, res) => res.sendFile(path.join(__dirname, 'formularios.js')));

// Páginas (EJS) vêm ANTES dos estáticos: assim "/" renderiza index.ejs
// em vez de o express.static entregar public/index.html.
app.use(paginas);

// A camada de visão (HTML/CSS/imagens) vive em public/.
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', rotas);
app.use('/api', naoEncontrado);   // qualquer /api/... desconhecido -> 404 em JSON
app.use(tratarErros);             // sempre por último

// `require.main === module`: só sobe a porta quando rodado direto (npm start);
// permite importar `app` em testes sem abrir porta.
if (require.main === module) {
  app.listen(PORTA, () => console.log(`Servidor rodando em http://localhost:${PORTA}`));
}

module.exports = app;
