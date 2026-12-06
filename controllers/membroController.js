const membroRepo = require('../src/membroRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');

// Atenção aos nomes: `:id` nas rotas é o id da LINHA da tabela Membro (coluna
// `id`), e `idmembro` é o id do USUÁRIO. São coisas diferentes.

// E-mail dos colegas não é exposto (dado pessoal); a tela só precisa de nome,
// foto e cargo.
const semEmail = ({ email, ...resto }) => resto;

async function listar(req, res) {
  const { membros } = await acessoAoGrupo(req.ids.idgrupo, req.iduser);
  res.json({ membros: membros.map(semEmail) });
}

async function alterarCargo(req, res) {
  const { grupo, membros } = await acessoAoGrupo(req.ids.idgrupo, req.iduser, { lider: true });

  const alvo = membros.find((m) => m.id === req.ids.id);
  if (!alvo) throw new HttpError(404, 'Membro não encontrado neste grupo');

  // O criador permanece sempre líder. Isso garante que o grupo nunca fique sem
  // nenhum líder (ninguém conseguiria mais editá-lo ou promover outros).
  if (alvo.idmembro === grupo.idcriador) {
    throw new HttpError(409, 'O cargo do criador do grupo não pode ser alterado');
  }

  await membroRepo.atualizarCargo(alvo.id, req.dados.cargo);
  res.json({ membro: semEmail({ ...alvo, cargo: req.dados.cargo }) });
}

// Serve para duas ações: o membro SAIR do grupo (remove a si mesmo) e o líder
// REMOVER outro membro.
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
