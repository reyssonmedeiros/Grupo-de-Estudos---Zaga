const usuarioRepo = require('../src/usuarioRepository');

async function carregarUsuario(req, res, next) {
  res.locals.usuario = null;
  const iduser = req.session && req.session.iduser;
  if (iduser) {
    const usuario = await usuarioRepo.buscarPorId(iduser);
    if (usuario) {
      req.iduser = iduser;
      res.locals.usuario = usuario;
    } else {
      delete req.session.iduser;
    }
  }
  next();
}

function exigirLoginPagina(req, res, next) {
  if (!res.locals.usuario) return res.redirect('/login');
  next();
}

function apenasVisitante(req, res, next) {
  if (res.locals.usuario) return res.redirect('/aluno');
  next();
}

module.exports = { carregarUsuario, exigirLoginPagina, apenasVisitante };