// Erro "esperado" com status HTTP. Controllers fazem `throw new HttpError(403, '...')`;
// no Express 5 o throw dentro de handler async já cai direto no tratarErros,
// então não precisa de try/catch nem de wrapper.
class HttpError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

function naoEncontrado(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// Handler global (4 parâmetros — o Express exige a assinatura completa).
// Regra de ouro: NUNCA devolver err.message de erros do MySQL ao cliente, pois
// vaza nomes de tabela/coluna. Traduzimos só os códigos que sabemos explicar.
function tratarErros(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    const corpo = { erro: err.message };
    if (err.detalhes) corpo.detalhes = err.detalhes;
    return res.status(err.status).json(corpo);
  }

  // Erros do body-parser (JSON malformado, corpo grande demais...)
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido' });
  if (err.type === 'entity.too.large')    return res.status(413).json({ erro: 'Corpo da requisição grande demais' });
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ erro: 'Requisição inválida' });
  }

  // Erros do MySQL que o schema pode provocar legitimamente
  switch (err.code) {
    case 'ER_DUP_ENTRY':           // UNIQUE: e-mail repetido, já é membro, etc.
      return res.status(409).json({ erro: 'Já existe um registro com estes dados' });
    case 'ER_ROW_IS_REFERENCED_2': // FK RESTRICT: ex. excluir usuário que tem posts
      return res.status(409).json({ erro: 'Não é possível excluir: existem registros vinculados a este item' });
    case 'ER_NO_REFERENCED_ROW_2': // FK inexistente no INSERT/UPDATE
      return res.status(400).json({ erro: 'Referência inválida: o registro relacionado não existe' });
  }

  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
}

module.exports = { HttpError, naoEncontrado, tratarErros };
