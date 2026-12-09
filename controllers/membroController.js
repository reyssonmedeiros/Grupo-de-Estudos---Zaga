const membroRepo = require('../src/membroRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');

const semEmail = ({ email, ...resto }) => resto;

async function listar(req, res) {
  const { membros } = await acessoAoGrupo(req.ids.idgrupo, req.iduser);
  res.json({ membros: membros.map(semEmail) });
}

async function alterarCargo(req, res) {
  const { grupo, membros } = await acessoAoGrupo(req.ids.idgrupo, req.iduser, { lider: true });

  const alvo = membros.find((m) => m.id === req.ids.id);
  if (!alvo) throw new HttpError(404, 'Membro não encontrado neste grupo');

  if (alvo.idmembro === grupo.idcriador) {
    throw new HttpError(409, 'O cargo do criador do grupo não pode ser alterado');
  }

  await membroRepo.atualizarCargo(alvo.id, req.dados.cargo);
  res.json({ membro: semEmail({ ...alvo, cargo: req.dados.cargo }) });
}

async function remover(req, res) {
  const { grupo, membro, membros } = await acessoAoGrupo(req.ids.idgrupo, req.iduser);

  const alvo = membros.find((m) => m.id === req.ids.id);
  if (!alvo) throw new HttpError(404, 'Membro não encontrado neste grupo');

  const ehProprio = alvo.idmembro === req.iduser;
  if (!ehProprio && membro.cargo !== 'lider') {
    throw new HttpError(403, 'Apenas líderes podem remover outros membros');
  }
  if (alvo.idmembro === grupo.idcriador) {
    throw new HttpError(409, 'O criador não pode sair nem ser removido; exclua o grupo se necessário');
  }

  await membroRepo.remover(alvo.id);
  res.status(204).end();
}

module.exports = { listar, alterarCargo, remover };
