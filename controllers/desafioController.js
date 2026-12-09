const desafioRepo = require('../src/desafioRepository');
const { HttpError } = require('../middlewares/erros');
const { acessoAoGrupo } = require('../middlewares/permissoes');
const { hoje } = require('../utils/datas');

async function aplicarExpiracao(desafios) {
  const dataHoje = hoje();
  for (const d of desafios) {
    if (d.status === 'ativo' && d.prazodata && d.prazodata < dataHoje) {
      await desafioRepo.expirar(d.iddesafio);
      d.status = 'expirado';
    }
  }
  return desafios;
}

async function carregar(iddesafio) {
  const d = await desafioRepo.buscarPorId(iddesafio);
  if (!d || d.idgrupo == null) throw new HttpError(404, 'Desafio não encontrado');
  return d;
}

async function listar(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser);
  const desafios = await desafioRepo.listarPorGrupo(req.ids.idgrupo);
  res.json({ desafios: await aplicarExpiracao(desafios) });
}

async function criar(req, res) {
  await acessoAoGrupo(req.ids.idgrupo, req.iduser, { lider: true });
  const d = req.dados;
  const id = await desafioRepo.criar({
    idgrupo: req.ids.idgrupo,
    titulo: d.titulo,
    mensagem: d.mensagem ?? null,
    prazodata: d.prazodata ?? null,
  });
  res.status(201).json({ desafio: await desafioRepo.buscarPorId(id) });
}

async function buscar(req, res) {
  const desafio = await carregar(req.ids.id);
  await acessoAoGrupo(desafio.idgrupo, req.iduser);
  const [atualizado] = await aplicarExpiracao([desafio]);
  res.json({ desafio: atualizado });
}

async function atualizar(req, res) {
  const desafio = await carregar(req.ids.id);
  await acessoAoGrupo(desafio.idgrupo, req.iduser, { lider: true });
  const d = req.dados;
  await desafioRepo.atualizar(desafio.iddesafio, {
    titulo: d.titulo !== undefined ? d.titulo : desafio.titulo,
    mensagem: d.mensagem !== undefined ? d.mensagem : desafio.mensagem,
    prazodata: d.prazodata !== undefined ? d.prazodata : desafio.prazodata,
  });
  res.json({ desafio: await desafioRepo.buscarPorId(desafio.iddesafio) });
}

async function expirar(req, res) {
  const desafio = await carregar(req.ids.id);
  await acessoAoGrupo(desafio.idgrupo, req.iduser, { lider: true });
  await desafioRepo.expirar(desafio.iddesafio);
  res.json({ desafio: await desafioRepo.buscarPorId(desafio.iddesafio) });
}

async function deletar(req, res) {
  const desafio = await carregar(req.ids.id);
  await acessoAoGrupo(desafio.idgrupo, req.iduser, { lider: true });
  await desafioRepo.deletar(desafio.iddesafio);
  res.status(204).end();
}

module.exports = { listar, criar, buscar, atualizar, expirar, deletar };
