const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const schemas = require('../models/schemas');
const { HttpError } = require('./erros');

const ajv = new Ajv({
  allErrors: true,        // devolve TODOS os erros de uma vez (melhor p/ formulário)
  verbose: true,          // necessário p/ ler `x-erro` via err.parentSchema
  // Remove campos desconhecidos (schemas têm additionalProperties:false). É a
  // defesa contra mass-assignment: ninguém consegue injetar `idcriador`, `iduser`
  // etc. pelo corpo — esses valores vêm sempre da sessão/URL.
  removeAdditional: true,
  // "5" -> 5. Necessário porque <form> HTML (urlencoded) manda tudo como string.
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

// validar('cadastro') -> middleware que valida req.body e deixa o resultado
// limpo (aparado, coagido, sem campos extras) em req.dados.
function validar(nomeSchema) {
  const validate = validadores[nomeSchema];
  if (!validate) throw new Error(`Schema desconhecido: ${nomeSchema}`);

  return (req, res, next) => {
    // Express 5: req.body é undefined quando não há corpo (no 4 era {}).
    const corpo = req.body === undefined ? {} : req.body;
    if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
      throw new HttpError(400, 'O corpo da requisição deve ser um objeto');
    }

    // Apara espaços das strings (como o front faz com .trim()), exceto senha:
    // espaços podem fazer parte de uma senha legítima.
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

// ids('idgrupo', 'id') -> valida parâmetros de rota como inteiros positivos
// (cabem em INT do MySQL) e os expõe como número em req.ids.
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
