const grupoRepo = require('../src/grupoRepository');
const membroRepo = require('../src/membroRepository');
const { HttpError } = require('./erros');

async function acessoAoGrupo(idgrupo, iduser, { lider = false, criador = false } = {}) {
  const grupo = await grupoRepo.buscarPorId(idgrupo);
  if (!grupo) throw new HttpError(404, 'Grupo não encontrado');

  const membros = await membroRepo.listarPorGrupo(idgrupo);
  const membro = membros.find((m) => m.idmembro === iduser);
  if (!membro) throw new HttpError(403, 'Você não faz parte deste grupo');

  if (criador && grupo.idcriador !== iduser) {
    throw new HttpError(403, 'Apenas o criador do grupo pode fazer isso');
  }
  if (lider && membro.cargo !== 'lider') {
    throw new HttpError(403, 'Apenas líderes do grupo podem fazer isso');
  }
  return { grupo, membro, membros };
}

module.exports = { acessoAoGrupo };
