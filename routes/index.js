const { Router } = require('express');

const router = Router();

router.use('/auth',        require('./authRoutes'));
router.use('/usuarios',    require('./usuarioRoutes'));
router.use('/grupos',      require('./grupoRoutes'));
router.use('/disciplinas', require('./disciplinaRoutes'));
router.use('/sessoes',     require('./sessaoRoutes'));

router.use(require('./membroRoutes'));
router.use(require('./forumRoutes'));
router.use(require('./desafioRoutes'));

module.exports = router;
