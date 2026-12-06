const sessaoRepo = require('../src/sessaoEstudoRepository');
const disciplinaRepo = require('../src/disciplinaRepository');
const { HttpError } = require('../middlewares/erros');
const { hoje, normalizarHora } = require('../utils/datas');

async function minha(id, iduser) {
  const s = await sessaoRepo.buscarPorId(id);
  if (!s || s.iduser !== iduser) throw new HttpError(404, 'Sessão de estudo não encontrada');
  return s;
}

// A disciplina referenciada precisa ser do próprio usuário — senão alguém
// poderia "pendurar" sessões na disciplina de outra pessoa (e travar a exclusão
// dela por causa do RESTRICT).
async function exigirDisciplinaMinha(iddisciplina, iduser) {
  const d = await disciplinaRepo.buscarPorId(iddisciplina);
  if (!d || d.iduser !== iduser) {
    throw new HttpError(400, 'Dados inválidos', [{ campo: 'disciplina', mensagem: 'Disciplina não encontrada' }]);
  }
}

// HH:MM:SS tem largura fixa, então comparar como string equivale a comparar horários.
function validarHorario(inicio, termino) {
  if (inicio && termino && normalizarHora(termino) <= normalizarHora(inicio)) {
    throw new HttpError(400, 'Dados inválidos', [{ campo: 'horatermino', mensagem: 'O término deve ser depois do início' }]);
  }
}

async function listar(req, res) {
  res.json({ sessoes: await sessaoRepo.listarPorUsuario(req.iduser) });
}

async function criar(req, res) {
  const d = req.dados;
  await exigirDisciplinaMinha(d.disciplina, req.iduser);
  validarHorario(d.horainicio, d.horatermino);

  const id = await sessaoRepo.criar({
    iduser: req.iduser,
    disciplina: d.disciplina,
    data: d.data || hoje(),
    horainicio: normalizarHora(d.horainicio) ?? null,
    horatermino: normalizarHora(d.horatermino) ?? null,
    observacao: d.observacao ?? null,
  });
  res.status(201).json({ sessao: await sessaoRepo.buscarPorId(id) });
}

async function buscar(req, res) {
  res.json({ sessao: await minha(req.ids.id, req.iduser) });
}

async function atualizar(req, res) {
  const atual = await minha(req.ids.id, req.iduser);
  const d = req.dados;

  // Mescla com o registro atual (o repositório atualiza todas as colunas).
  const novo = {
    disciplina: d.disciplina !== undefined ? d.disciplina : atual.disciplina,
    data: d.data !== undefined ? d.data : atual.data,
    horainicio: d.horainicio !== undefined ? d.horainicio : atual.horainicio,
    horatermino: d.horatermino !== undefined ? d.horatermino : atual.horatermino,
    observacao: d.observacao !== undefined ? d.observacao : atual.observacao,
  };
  if (novo.disciplina !== atual.disciplina) await exigirDisciplinaMinha(novo.disciplina, req.iduser);
  validarHorario(novo.horainicio, novo.horatermino);

  await sessaoRepo.atualizar(req.ids.id, {
    ...novo,
    horainicio: normalizarHora(novo.horainicio) ?? null,
    horatermino: normalizarHora(novo.horatermino) ?? null,
  });
  res.json({ sessao: await sessaoRepo.buscarPorId(req.ids.id) });
}

async function deletar(req, res) {
  await minha(req.ids.id, req.iduser);
  await sessaoRepo.deletar(req.ids.id);
  res.status(204).end();
}

module.exports = { listar, criar, buscar, atualizar, deletar };
