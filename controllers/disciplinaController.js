const disciplinaRepo = require('../src/disciplinaRepository');
const { HttpError } = require('../middlewares/erros');

// Disciplinas são PESSOAIS (cada usuário tem as suas). Quando a disciplina
// existe mas é de outra pessoa, respondemos 404 — e não 403 — para não revelar
// que aquele id existe.
async function minha(id, iduser) {
  const d = await disciplinaRepo.buscarPorId(id);
  if (!d || d.iduser !== iduser) throw new HttpError(404, 'Disciplina não encontrada');
  return d;
}

async function listar(req, res) {
  res.json({ disciplinas: await disciplinaRepo.listarPorUsuario(req.iduser) });
}

async function criar(req, res) {
  const id = await disciplinaRepo.criar({ nome: req.dados.nome, iduser: req.iduser });
  res.status(201).json({ disciplina: await disciplinaRepo.buscarPorId(id) });
}

async function buscar(req, res) {
  res.json({ disciplina: await minha(req.ids.id, req.iduser) });
}

async function atualizar(req, res) {
  await minha(req.ids.id, req.iduser);
  await disciplinaRepo.atualizar(req.ids.id, { nome: req.dados.nome });
  res.json({ disciplina: await disciplinaRepo.buscarPorId(req.ids.id) });
}

async function deletar(req, res) {
  await minha(req.ids.id, req.iduser);
  // SessaoEstudo.disciplina é ON DELETE RESTRICT: se houver sessões registradas
  // o banco recusa e o handler global devolve 409 (preserva o histórico).
  await disciplinaRepo.deletar(req.ids.id);
  res.status(204).end();
}

module.exports = { listar, criar, buscar, atualizar, deletar };
