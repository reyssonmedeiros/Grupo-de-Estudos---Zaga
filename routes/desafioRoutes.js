const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/desafioController');

const router = Router();

router.get('/grupos/:idgrupo/desafios',  exigirLogin, ids('idgrupo'), c.listar);
router.post('/grupos/:idgrupo/desafios', exigirLogin, ids('idgrupo'), validar('desafio'), c.criar);

router.get('/desafios/:id',    exigirLogin, ids('id'), c.buscar);
router.put('/desafios/:id',    exigirLogin, ids('id'), validar('atualizarDesafio'), c.atualizar);
router.post('/desafios/:id/expirar', exigirLogin, ids('id'), c.expirar);
router.delete('/desafios/:id', exigirLogin, ids('id'), c.deletar);

module.exports = router;
