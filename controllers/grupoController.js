const grupoRepo = require('../src/grupoRepository');
const membroRepo = require('../src/membroRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');

// O código de convite é a "chave" de entrada no grupo. Só quem já é membro o vê;
// caso contrário a listagem pública de grupos permitiria entrar em qualquer um.
const semCodigo = ({ codigo_convite, ...resto }) => resto;

// Todos os grupos (para descoberta), sem o código de convite.
async function listarTodos(req, res) {
  const grupos = await grupoRepo.listarTodos();
  res.json({ grupos: grupos.map(semCodigo) });
}

// Grupos dos quais o usuário logado participa (inclui o código de convite).
async function listarMeus(req, res) {
  res.json({ grupos: await grupoRepo.listarPorUsuario(req.iduser) });
}

async function criar(req, res) {
  const { nome, descricao = null } = req.dados;

  // grupoRepository gera o código com Math.random() e a coluna é UNIQUE; numa
  // colisão rara o INSERT falha com ER_DUP_ENTRY. Tentamos de novo (até 3x) —
  // seguro, pois a colisão ocorre no INSERT do grupo, antes de qualquer Membro.
  let criado;
  for (let tentativa = 1; ; tentativa++) {
    try {
      criado = await grupoRepo.criar({ nome, descricao, idcriador: req.iduser });
      break;
    } catch (e) {
      if (e.code !== 'ER_DUP_ENTRY' || tentativa >= 3) throw e;
    }
  }
  res.status(201).json({ grupo: await grupoRepo.buscarPorId(criado.id) });
}

async function buscar(req, res) {
  const grupo = await grupoRepo.buscarPorId(req.ids.idgrupo);
  if (!grupo) throw new HttpError(404, 'Grupo não encontrado');

  const membros = await membroRepo.listarPorGrupo(grupo.idgrupo);
  const eu = membros.find((m) => m.idmembro === req.iduser);
  res.json({
    grupo: eu ? grupo : semCodigo(grupo),
    meu_cargo: eu ? eu.cargo : null,
    total_membros: membros.length,
  });
}

// Editar nome/descrição: qualquer líder.
async function atualizar(req, res) {
  const { grupo } = await acessoAoGrupo(req.ids.idgrupo, req.iduser, { lider: true });
  const d = req.dados;
  await grupoRepo.atualizar(grupo.idgrupo, {
    nome: d.nome !== undefined ? d.nome : grupo.nome,
    descricao: d.descricao !== undefined ? d.descricao : grupo.descricao,
  });
  res.json({ grupo: await grupoRepo.buscarPorId(grupo.idgrupo) });
}

// Excluir o grupo apaga em cascata membros, posts, comentários e desafios.
// Por ser irreversível, é restrito ao CRIADOR (não a qualquer líder).
async function deletar(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser, { criador: true });
  await grupoRepo.deletar(req.ids.idgrupo);
  res.status(204).end();
}

async function entrar(req, res) {
  // Códigos são gerados em MAIÚSCULAS; normalizamos para tolerar digitação.
  const grupo = await grupoRepo.buscarPorCodigo(req.dados.codigo.toUpperCase());
  if (!grupo) throw new HttpError(404, 'Código de convite inválido');

  const membros = await membroRepo.listarPorGrupo(grupo.idgrupo);
  if (membros.some((m) => m.idmembro === req.iduser)) {
    throw new HttpError(409, 'Você já faz parte deste grupo');
  }
  await membroRepo.adicionar({ idgrupo: grupo.idgrupo, idmembro: req.iduser, cargo: 'membro' });
  res.status(201).json({ grupo });
}

module.exports = { listarTodos, listarMeus, criar, buscar, atualizar, deletar, entrar };
