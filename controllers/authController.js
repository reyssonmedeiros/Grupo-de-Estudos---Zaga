const bcrypt = require('bcrypt');
const usuarioRepo = require('../src/usuarioRepository');
const { HttpError } = require('../middlewares/erros');

const HASH_FALSO = bcrypt.hashSync('senha-falsa-para-igualar-tempo', 12);

const regenerarSessao = (req) =>
  new Promise((ok, falha) => req.session.regenerate((e) => (e ? falha(e) : ok())));
const salvarSessao = (req) =>
  new Promise((ok, falha) => req.session.save((e) => (e ? falha(e) : ok())));
const destruirSessao = (req) =>
  new Promise((ok, falha) => req.session.destroy((e) => (e ? falha(e) : ok())));

async function login(req, res) {
  const { email, senha } = req.dados;
  const usuario = await usuarioRepo.buscarPorEmail(email.toLowerCase());

  const senhaConfere = await bcrypt.compare(senha, usuario ? usuario.senha : HASH_FALSO);
  if (!usuario || !senhaConfere) throw new HttpError(401, 'E-mail ou senha inválidos');

  await regenerarSessao(req);
  req.session.iduser = usuario.iduser;
  await salvarSessao(req);

  res.json({ usuario: await usuarioRepo.buscarPorId(usuario.iduser) });
}

async function logout(req, res) {
  if (req.session) await destruirSessao(req);
  res.clearCookie('zaga.sid');
  res.status(204).end();
}

async function me(req, res) {
  const usuario = await usuarioRepo.buscarPorId(req.iduser);
  if (!usuario) {
    await destruirSessao(req);
    throw new HttpError(401, 'Faça login para continuar');
  }
  res.json({ usuario });
}

module.exports = { login, logout, me };
