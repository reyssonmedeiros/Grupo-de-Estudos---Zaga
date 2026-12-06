const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/usuarioController');

const router = Router();

// Único endpoint público além do login: criar a própria conta.
router.post('/', validar('cadastro'), c.cadastrar);

// Daqui para baixo (dentro de /api/usuarios) tudo exige login.
router.use(exigirLogin);
router.get('/',       c.listar);
router.get('/:id',    ids('id'), c.buscar);
router.put('/:id',    ids('id'), validar('atualizarUsuario'), c.atualizar);
router.delete('/:id', ids('id'), c.deletar);

module.exports = router;
