// Monta todas as rotas da API. O server.js as coloca sob o prefixo /api.
const { Router } = require('express');

const router = Router();

router.use('/auth',        require('./authRoutes'));
router.use('/usuarios',    require('./usuarioRoutes'));
router.use('/grupos',      require('./grupoRoutes'));
router.use('/disciplinas', require('./disciplinaRoutes'));
router.use('/sessoes',     require('./sessaoRoutes'));

// Estes têm caminhos que misturam /grupos/:id/... e /posts, /desafios, etc.;
// por isso ficam na raiz e declaram o caminho completo (ver cada arquivo).
router.use(require('./membroRoutes'));
router.use(require('./forumRoutes'));
router.use(require('./desafioRoutes'));

module.exports = router;
