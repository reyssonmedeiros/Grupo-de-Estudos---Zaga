const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/membroController');

const router = Router();

router.get('/grupos/:idgrupo/membros',
  exigirLogin, ids('idgrupo'), c.listar);

router.patch('/grupos/:idgrupo/membros/:id/cargo',
  exigirLogin, ids('idgrupo', 'id'), validar('cargo'), c.alterarCargo);

router.delete('/grupos/:idgrupo/membros/:id',
  exigirLogin, ids('idgrupo', 'id'), c.remover);

module.exports = router;
