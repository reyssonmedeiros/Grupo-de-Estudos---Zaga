const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/sessaoController');

const router = Router();
router.use(exigirLogin);

router.get('/',       c.listar);
router.post('/',      validar('sessao'), c.criar);
router.get('/:id',    ids('id'), c.buscar);
router.put('/:id',    ids('id'), validar('atualizarSessao'), c.atualizar);
router.delete('/:id', ids('id'), c.deletar);

module.exports = router;
