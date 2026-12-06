const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/grupoController');

const router = Router();
router.use(exigirLogin);

router.get('/',       c.listarTodos);
// Rotas fixas (/meus, /entrar) vêm ANTES de /:idgrupo para não serem lidas como id.
router.get('/meus',   c.listarMeus);
router.post('/entrar', validar('entrarGrupo'), c.entrar);
router.post('/',      validar('grupo'), c.criar);

router.get('/:idgrupo',    ids('idgrupo'), c.buscar);
router.put('/:idgrupo',    ids('idgrupo'), validar('atualizarGrupo'), c.atualizar);
router.delete('/:idgrupo', ids('idgrupo'), c.deletar);

module.exports = router;
