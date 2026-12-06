const forumRepo = require('../src/forumRepository');
const usuarioRepo = require('../src/usuarioRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');

// Forum.idgrupo e Comentarios.idpost são NULLABLE no schema. Um registro "solto"
// (sem grupo) não tem como ter regra de acesso, então o tratamos como inexistente.
async function carregarPost(idpost) {
  const post = await forumRepo.buscarPorId(idpost);
  if (!post || post.idgrupo == null) throw new HttpError(404, 'Post não encontrado');
  return post;
}

async function carregarComentario(idcomentario) {
  const comentario = await forumRepo.buscarComentarioPorId(idcomentario);
  if (!comentario || comentario.idpost == null) throw new HttpError(404, 'Comentário não encontrado');
  const post = await carregarPost(comentario.idpost);
  return { comentario, post };
}

// Regras de conteúdo (decisão): EDITAR só o autor; EXCLUIR o autor ou um líder
// do grupo (moderação). Líder não reescreve a fala dos outros.
function exigirAutor(item, iduser) {
  if (item.iduser !== iduser) throw new HttpError(403, 'Apenas o autor pode editar este conteúdo');
}
function exigirAutorOuLider(item, membro, iduser) {
  if (item.iduser !== iduser && membro.cargo !== 'lider') {
    throw new HttpError(403, 'Apenas o autor ou um líder pode excluir este conteúdo');
  }
}

// ---------------- posts ----------------

async function listarPosts(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser);
  res.json({ posts: await forumRepo.listarPorGrupo(req.ids.idgrupo) });
}

async function criarPost(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser);
  const id = await forumRepo.criarPost({
    idgrupo: req.ids.idgrupo,
    iduser: req.iduser,           // autor = quem está logado, nunca vem do corpo
    topico: req.dados.topico,
    mensagem: req.dados.mensagem,
  });
  res.status(201).json({ post: await forumRepo.buscarPorId(id) });
}

async function buscarPost(req, res) {
  const post = await carregarPost(req.ids.id);
  await acessoAoGrupo(post.idgrupo, req.iduser);
  const [autor, comentarios] = await Promise.all([
    usuarioRepo.buscarPorId(post.iduser),
    forumRepo.listarComentariosPorPost(post.idpost),
  ]);
  res.json({ post: { ...post, autor_nome: autor ? autor.nome : null }, comentarios });
}

async function atualizarPost(req, res) {
  const post = await carregarPost(req.ids.id);
  await acessoAoGrupo(post.idgrupo, req.iduser);   // quem saiu do grupo não edita mais
  exigirAutor(post, req.iduser);
  await forumRepo.atualizarPost(post.idpost, {
    topico: req.dados.topico !== undefined ? req.dados.topico : post.topico,
    mensagem: req.dados.mensagem !== undefined ? req.dados.mensagem : post.mensagem,
  });
  res.json({ post: await forumRepo.buscarPorId(post.idpost) });
}

async function deletarPost(req, res) {
  const post = await carregarPost(req.ids.id);
  const { membro } = await acessoAoGrupo(post.idgrupo, req.iduser);
  exigirAutorOuLider(post, membro, req.iduser);
  await forumRepo.deletarPost(post.idpost);        // comentários saem em cascata
  res.status(204).end();
}

// ---------------- comentários ----------------

async function listarComentarios(req, res) {
  const post = await carregarPost(req.ids.id);
  await acessoAoGrupo(post.idgrupo, req.iduser);
  res.json({ comentarios: await forumRepo.listarComentariosPorPost(post.idpost) });
}

async function criarComentario(req, res) {
  const post = await carregarPost(req.ids.id);
  await acessoAoGrupo(post.idgrupo, req.iduser);
  const id = await forumRepo.criarComentario({
    idpost: post.idpost,
    iduser: req.iduser,
    mensagem: req.dados.mensagem,
  });
  res.status(201).json({ comentario: await forumRepo.buscarComentarioPorId(id) });
}

async function atualizarComentario(req, res) {
  const { comentario, post } = await carregarComentario(req.ids.id);
  await acessoAoGrupo(post.idgrupo, req.iduser);
  exigirAutor(comentario, req.iduser);
  await forumRepo.atualizarComentario(comentario.idcomentario, { mensagem: req.dados.mensagem });
  res.json({ comentario: await forumRepo.buscarComentarioPorId(comentario.idcomentario) });
}

async function deletarComentario(req, res) {
  const { comentario, post } = await carregarComentario(req.ids.id);
  const { membro } = await acessoAoGrupo(post.idgrupo, req.iduser);
  exigirAutorOuLider(comentario, membro, req.iduser);
  await forumRepo.deletarComentario(comentario.idcomentario);
  res.status(204).end();
}

module.exports = {
  listarPosts, criarPost, buscarPost, atualizarPost, deletarPost,
  listarComentarios, criarComentario, atualizarComentario, deletarComentario,
};
