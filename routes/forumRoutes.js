const { Router } = require('express');
const { validar, ids } = require('../middlewares/validar');
const { exigirLogin } = require('../middlewares/auth');
const c = require('../controllers/forumController');

const router = Router();

// Posts: listar/criar são "dentro do grupo"; o resto é pelo id do post.
router.get('/grupos/:idgrupo/posts',  exigirLogin, ids('idgrupo'), c.listarPosts);
router.post('/grupos/:idgrupo/posts', exigirLogin, ids('idgrupo'), validar('post'), c.criarPost);

router.get('/posts/:id',    exigirLogin, ids('id'), c.buscarPost);
router.put('/posts/:id',    exigirLogin, ids('id'), validar('atualizarPost'), c.atualizarPost);
router.delete('/posts/:id', exigirLogin, ids('id'), c.deletarPost);

// Comentários
router.get('/posts/:id/comentarios',  exigirLogin, ids('id'), c.listarComentarios);
router.post('/posts/:id/comentarios', exigirLogin, ids('id'), validar('comentario'), c.criarComentario);

router.put('/comentarios/:id',    exigirLogin, ids('id'), validar('atualizarComentario'), c.atualizarComentario);
router.delete('/comentarios/:id', exigirLogin, ids('id'), c.deletarComentario);

module.exports = router;
