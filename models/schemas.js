const texto = (max, extra = {}) => ({ type: 'string', minLength: 1, maxLength: max, ...extra });
const textoOuNulo = (max) => ({ type: ['string', 'null'], maxLength: max });

const senha = {
  type: 'string',
  minLength: 8,
  maxLength: 72,
  allOf: [
    { pattern: '[A-Z]', 'x-erro': 'A senha precisa de uma letra maiúscula' },
    { pattern: '[a-z]', 'x-erro': 'A senha precisa de uma letra minúscula' },
    { pattern: '[0-9]', 'x-erro': 'A senha precisa de um número' },
    { pattern: '[!@#$%^&*(),.?":{}|<>]', 'x-erro': 'A senha precisa de um caractere especial' },
  ],
};

const hora = {
  type: ['string', 'null'],
  pattern: '^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$',
  'x-erro': 'Use o formato HH:MM',
};

function parcial(schema) {
  const { required, ...resto } = schema;
  return { ...resto, minProperties: 1 };
}

const cadastro = {
  type: 'object',
  required: ['nome', 'email', 'nascimento', 'senha'],
  additionalProperties: false,
  properties: {
    nome: texto(50),
    email: { type: 'string', format: 'email', maxLength: 100 },
    nascimento: { type: 'string', format: 'date' },
    senha,
    foto: textoOuNulo(255),
    bio: textoOuNulo(500),
  },
};

const login = {
  type: 'object',
  required: ['email', 'senha'],
  additionalProperties: false,
  properties: {
    email: texto(100),
    senha: texto(128),
  },
};

const usuarioProps = {
  nome: texto(50),
  nascimento: { type: 'string', format: 'date' },
  foto: textoOuNulo(255),
  bio: textoOuNulo(500),
};
const atualizarUsuario = parcial({ type: 'object', additionalProperties: false, properties: usuarioProps });

const grupo = {
  type: 'object',
  required: ['nome'],
  additionalProperties: false,
  properties: { nome: texto(50), descricao: textoOuNulo(500) },
};

const entrarGrupo = {
  type: 'object',
  required: ['codigo'],
  additionalProperties: false,
  properties: { codigo: texto(10) },
};

const cargo = {
  type: 'object',
  required: ['cargo'],
  additionalProperties: false,
  properties: { cargo: { type: 'string', enum: ['lider', 'membro'] } },
};

const disciplina = {
  type: 'object',
  required: ['nome'],
  additionalProperties: false,
  properties: { nome: texto(50) },
};

const sessaoProps = {
  disciplina: { type: 'integer', minimum: 1 },
  data: { type: 'string', format: 'date' },
  horainicio: hora,
  horatermino: hora,
  observacao: textoOuNulo(255),
};
const sessao = { type: 'object', required: ['disciplina'], additionalProperties: false, properties: sessaoProps };
const atualizarSessao = parcial(sessao);

const postProps = { topico: texto(100), mensagem: texto(10000) };
const post = { type: 'object', required: ['topico', 'mensagem'], additionalProperties: false, properties: postProps };
const atualizarPost = parcial(post);

const comentario = {
  type: 'object',
  required: ['mensagem'],
  additionalProperties: false,
  properties: { mensagem: texto(10000) },
};

const desafioProps = {
  titulo: texto(100),
  mensagem: textoOuNulo(10000),
  prazodata: { type: ['string', 'null'], format: 'date' },
};
const desafio = { type: 'object', required: ['titulo'], additionalProperties: false, properties: desafioProps };
const atualizarDesafio = parcial(desafio);

module.exports = {
  cadastro, login, atualizarUsuario,
  grupo, atualizarGrupo: parcial(grupo), entrarGrupo, cargo,
  disciplina, atualizarDisciplina: disciplina,
  sessao, atualizarSessao,
  post, atualizarPost, comentario, atualizarComentario: comentario,
  desafio, atualizarDesafio,
};
