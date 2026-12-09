const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const schemas = require('../models/schemas');
const { HttpError } = require('./erros');

const ajv = new Ajv({
  allErrors: true,
  verbose: true,
  removeAdditional: true,
  coerceTypes: true,
});
addFormats(ajv);
ajv.addKeyword('x-erro');

const validadores = Object.fromEntries(
  Object.entries(schemas).map(([nome, schema]) => [nome, ajv.compile(schema)])
);

function mensagem(err) {
  const custom = err.parentSchema && err.parentSchema['x-erro'];
  if (custom) return custom;
  switch (err.keyword) {
    case 'required':   return 'Campo obrigatório';
    case 'minLength':  return err.params.limit === 1 ? 'Não pode ficar vazio' : `Mínimo de ${err.params.limit} caracteres`;
    case 'maxLength':  return `Máximo de ${err.params.limit} caracteres`;
    case 'format':     return 'Formato inválido';
    case 'enum':       return `Valor inválido (use: ${err.params.allowedValues.join(', ')})`;
    case 'minProperties': return 'Envie ao menos um campo para atualizar';
    case 'type':       return 'Tipo de dado inválido';
    default:           return 'Valor inválido';
  }
}

function validar(nomeSchema) {
  const validate = validadores[nomeSchema];
  if (!validate) throw new Error(`Schema desconhecido: ${nomeSchema}`);

  return (req, res, next) => {
    const corpo = req.body === undefined ? {} : req.body;
    if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
      throw new HttpError(400, 'O corpo da requisição deve ser um objeto');
    }

    const dados = {};
    for (const [k, v] of Object.entries(corpo)) {
      dados[k] = typeof v === 'string' && k !== 'senha' ? v.trim() : v;
    }

    if (!validate(dados)) {
      const detalhes = validate.errors.map((e) => ({
        campo: e.keyword === 'required' ? e.params.missingProperty : e.instancePath.replace(/^\//, '') || null,
        mensagem: mensagem(e),
      }));
      throw new HttpError(400, 'Dados inválidos', detalhes);
    }
    req.dados = dados;
    next();
  };
}

function ids(...nomes) {
  return (req, res, next) => {
    req.ids = {};
    for (const nome of nomes) {
      const valor = req.params[nome];
      if (!/^[1-9]\d{0,9}$/.test(valor) || Number(valor) > 2147483647) {
        throw new HttpError(400, `Parâmetro inválido: ${nome}`);
      }
      req.ids[nome] = Number(valor);
    }
    next();
  };
}

module.exports = { validar, ids };
