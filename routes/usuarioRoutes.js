const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/usuarioController');

const router = Router();

router.post('/', validar('cadastro'), c.cadastrar);

router.use(exigirLogin);
router.get('/',       c.listar);
router.get('/:id',    ids('id'), c.buscar);
router.put('/:id',    ids('id'), validar('atualizarUsuario'), c.atualizar);
router.delete('/:id', ids('id'), c.deletar);

module.exports = router;
