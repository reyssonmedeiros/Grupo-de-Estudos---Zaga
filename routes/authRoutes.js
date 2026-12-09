const { Router } = require('express');
const { validar } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/authController');

const router = Router();

router.post('/login',  validar('login'), c.login);
router.post('/logout', c.logout);
router.get('/me',      exigirLogin, c.me);

module.exports = router;
