// Middlewares das PÁGINAS (não da API). Diferença importante: a API responde
// 401 em JSON; a página redireciona o navegador para /login.
const usuarioRepo = require('../src/usuarioRepository');

// Roda em toda requisição de página. Se há sessão, busca o usuário e o expõe
// às views como `usuario` (sem a coluna senha). Sem sessão, `usuario` = null.
async function carregarUsuario(req, res, next) {
  res.locals.usuario = null;
  const iduser = req.session && req.session.iduser;
  if (iduser) {
    const usuario = await usuarioRepo.buscarPorId(iduser);
    if (usuario) {
      req.iduser = iduser;          // mesma convenção do middlewares/auth.js
      res.locals.usuario = usuario;
    } else {
      delete req.session.iduser;    // usuário foi excluído: encerra a sessão dele
    }
  }
  next();
}

// Páginas que exigem login.
function exigirLoginPagina(req, res, next) {
  if (!res.locals.usuario) return res.redirect('/login');
  next();
}

// Páginas só para visitantes (login/cadastro): quem já entrou vai para o perfil.
function apenasVisitante(req, res, next) {
  if (res.locals.usuario) return res.redirect('/aluno');
  next();
}

module.exports = { carregarUsuario, exigirLoginPagina, apenasVisitante };