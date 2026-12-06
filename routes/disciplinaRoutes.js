const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/disciplinaController');

const router = Router();
router.use(exigirLogin);

router.get('/',       c.listar);
router.post('/',      validar('disciplina'), c.criar);
router.get('/:id',    ids('id'), c.buscar);
router.put('/:id',    ids('id'), validar('atualizarDisciplina'), c.atualizar);
router.delete('/:id', ids('id'), c.deletar);

module.exports = router;
