const { Router } = require('express');
const { carregarUsuario, exigirLoginPagina, apenasVisitante } = require('../middlewares/pagina');
const paginasController = require('../controllers/paginasController');

const router = Router();

const PAGINAS = [
  { rota: '/',          view: 'index' },
  { rota: '/login',     view: 'login',    acesso: 'visitante' },
  { rota: '/cadastro',  view: 'cadastro', acesso: 'visitante' },
  { rota: '/aluno',     view: 'aluno',    acesso: 'logado', handler: paginasController.aluno },
  { rota: '/grupos',    view: 'grupos',   acesso: 'logado' },
  { rota: '/forum',     view: 'forum',    acesso: 'logado' },
  { rota: '/desafios',  view: 'desafios', acesso: 'logado' },
];

const GUARDAS = { logado: exigirLoginPagina, visitante: apenasVisitante };

router.use(carregarUsuario);

for (const { rota, view, acesso, handler } of PAGINAS) {
  const guarda = acesso ? [GUARDAS[acesso]] : [];
  router.get(rota, ...guarda, handler || ((req, res) => res.render(view)));

  const antiga = rota === '/' ? '/index.html' : `${rota}.html`;
  router.get(antiga, (req, res) => res.redirect(302, rota));
}

module.exports = router;