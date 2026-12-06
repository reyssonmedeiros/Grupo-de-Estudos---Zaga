const grupoRepo = require('../src/grupoRepository');
const membroRepo = require('../src/membroRepository');
const { HttpError } = require('./erros');

// Regra única de acesso a grupos, usada por TODOS os controllers que mexem em
// algo "dentro" de um grupo (membros, fórum, desafios).
//
//   acessoAoGrupo(idgrupo, iduser)                    -> precisa ser membro
//   acessoAoGrupo(idgrupo, iduser, { lider: true })   -> precisa ser líder
//   acessoAoGrupo(idgrupo, iduser, { criador: true }) -> precisa ser o criador
//
// Devolve { grupo, membro, membros } para o chamador não repetir as consultas.
// (O membroRepository não tem "buscar por grupo+usuário"; filtramos a lista,
// que de qualquer forma é pequena — grupos de estudo, não redes sociais.)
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
