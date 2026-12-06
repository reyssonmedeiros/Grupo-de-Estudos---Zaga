const { Router } = require('express');
const { validar } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/authController');

const router = Router();

router.post('/login',  validar('login'), c.login);
router.post('/logout', c.logout);                 // idempotente: não exige estar logado
router.get('/me',      exigirLogin, c.me);        // "quem sou eu?" — útil p/ o front checar sessão

module.exports = router;
