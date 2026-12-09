const grupoRepo = require('../src/grupoRepository');
const membroRepo = require('../src/membroRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');

const semCodigo = ({ codigo_convite, ...resto }) => resto;

async function listarTodos(req, res) {
  const grupos = await grupoRepo.listarTodos();
  res.json({ grupos: grupos.map(semCodigo) });
}

async function listarMeus(req, res) {
  res.json({ grupos: await grupoRepo.listarPorUsuario(req.iduser) });
}

async function criar(req, res) {
  const { nome, descricao = null } = req.dados;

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

async function atualizar(req, res) {
  const { grupo } = await acessoAoGrupo(req.ids.idgrupo, req.iduser, { lider: true });
  const d = req.dados;
  await grupoRepo.atualizar(grupo.idgrupo, {
    nome: d.nome !== undefined ? d.nome : grupo.nome,
    descricao: d.descricao !== undefined ? d.descricao : grupo.descricao,
  });
  res.json({ grupo: await grupoRepo.buscarPorId(grupo.idgrupo) });
}

async function deletar(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser, { criador: true });
  await grupoRepo.deletar(req.ids.idgrupo);
  res.status(204).end();
}

async function entrar(req, res) {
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
