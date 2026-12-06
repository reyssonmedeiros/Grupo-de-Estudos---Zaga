const bcrypt = require('bcrypt');
const usuarioRepo = require('../src/usuarioRepository');
const { HttpError } = require('../middlewares/erros');

const CUSTO_BCRYPT = 12;   // ~250ms por hash; padrão atual razoável
const IDADE_MINIMA = 13;   // mesma regra de validarDataNascimento() no front

// O front valida isso no navegador; aqui é a validação "de verdade".
// `nascimento` já passou pelo ajv (formato 'date'), então é 'YYYY-MM-DD' válido.
function validarNascimento(nascimento) {
  const [ano, mes, dia] = nascimento.split('-').map(Number);
  const agora = new Date();
  if (new Date(ano, mes - 1, dia) > agora) {
    throw new HttpError(400, 'Dados inválidos', [{ campo: 'nascimento', mensagem: 'A data não pode ser no futuro' }]);
  }
  let idade = agora.getFullYear() - ano;
  if (agora.getMonth() < mes - 1 || (agora.getMonth() === mes - 1 && agora.getDate() < dia)) idade--;
  if (idade < IDADE_MINIMA) {
    throw new HttpError(400, 'Dados inválidos', [{ campo: 'nascimento', mensagem: `Você precisa ter pelo menos ${IDADE_MINIMA} anos` }]);
  }
}

// Visão "pública" de um usuário: SEM e-mail e SEM data de nascimento. Qualquer
// usuário logado pode ver os outros (nome/foto/bio), mas e-mail e idade são dados
// pessoais — só o próprio dono os vê.
const publico = ({ iduser, nome, foto, bio }) => ({ iduser, nome, foto, bio });

async function cadastrar(req, res) {
  const { nome, email, nascimento, senha, foto = null, bio = null } = req.dados;
  validarNascimento(nascimento);

  const emailNormalizado = email.toLowerCase();
  // Checagem prévia só para dar uma mensagem melhor. A garantia real contra
  // duplicidade é o UNIQUE do banco (corrida entre duas requisições cai no
  // handler global como 409).
  if (await usuarioRepo.buscarPorEmail(emailNormalizado)) {
    throw new HttpError(409, 'E-mail já cadastrado');
  }

  const hash = await bcrypt.hash(senha, CUSTO_BCRYPT);
  const iduser = await usuarioRepo.criar({ nome, nascimento, email: emailNormalizado, senha: hash, foto, bio });
  res.status(201).json({ usuario: await usuarioRepo.buscarPorId(iduser) });
}

async function listar(req, res) {
  const usuarios = await usuarioRepo.listarTodos();
  res.json({ usuarios: usuarios.map(publico) });
}

async function buscar(req, res) {
  const usuario = await usuarioRepo.buscarPorId(req.ids.id);
  if (!usuario) throw new HttpError(404, 'Usuário não encontrado');
  res.json({ usuario: usuario.iduser === req.iduser ? usuario : publico(usuario) });
}

async function atualizar(req, res) {
  if (req.ids.id !== req.iduser) throw new HttpError(403, 'Você só pode editar o seu próprio perfil');

  const atual = await usuarioRepo.buscarPorId(req.iduser);
  if (!atual) throw new HttpError(404, 'Usuário não encontrado');

  const d = req.dados;
  if (d.nascimento !== undefined) validarNascimento(d.nascimento);

  // O repositório faz UPDATE de todas as colunas, então mesclamos: o que não veio
  // no corpo permanece como está. `foto: null` limpa a foto.
  // Para `bio`, o repositório usa COALESCE (null = manter); como aqui o cliente
  // que envia `bio: null` quer LIMPAR, convertemos para '' (string vazia).
  await usuarioRepo.atualizar(req.iduser, {
    nome: d.nome !== undefined ? d.nome : atual.nome,
    nascimento: d.nascimento !== undefined ? d.nascimento : atual.nascimento,
    foto: d.foto !== undefined ? d.foto : atual.foto,
    bio: d.bio === null ? '' : d.bio,
  });
  res.json({ usuario: await usuarioRepo.buscarPorId(req.iduser) });
}

async function deletar(req, res) {
  if (req.ids.id !== req.iduser) throw new HttpError(403, 'Você só pode excluir a sua própria conta');
  // O banco recusa (FK RESTRICT) se o usuário tiver posts/comentários ou for
  // criador de grupo; o handler global traduz isso em 409.
  await usuarioRepo.deletar(req.iduser);
  await new Promise((ok) => req.session.destroy(ok));
  res.clearCookie('zaga.sid');
  res.status(204).end();
}

module.exports = { cadastrar, listar, buscar, atualizar, deletar };
