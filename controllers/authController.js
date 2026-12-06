const bcrypt = require('bcrypt');
const usuarioRepo = require('../src/usuarioRepository');
const { HttpError } = require('../middlewares/erros');

// Hash de uma senha qualquer, calculado uma vez na subida. Usado no login quando
// o e-mail NÃO existe, para que o bcrypt.compare rode do mesmo jeito. Sem isso,
// "e-mail inexistente" responderia em ~1ms e "senha errada" em ~250ms — dá para
// descobrir quais e-mails estão cadastrados medindo o tempo da resposta.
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
  // Mesma mensagem para "não existe" e "senha errada" (não revela qual dos dois).
  if (!usuario || !senhaConfere) throw new HttpError(401, 'E-mail ou senha inválidos');

  // regenerate() troca o ID da sessão no login: impede "session fixation"
  // (atacante plantar um ID de sessão conhecido antes de a vítima logar).
  await regenerarSessao(req);
  req.session.iduser = usuario.iduser;
  await salvarSessao(req);

  // buscarPorId NÃO traz a coluna senha, ao contrário de buscarPorEmail.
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
    // Sessão de um usuário que foi excluído: encerra em vez de devolver 404.
    await destruirSessao(req);
    throw new HttpError(401, 'Faça login para continuar');
  }
  res.json({ usuario });
}

module.exports = { login, logout, me };
