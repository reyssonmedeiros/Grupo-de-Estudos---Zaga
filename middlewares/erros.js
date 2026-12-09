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

function tratarErros(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    const corpo = { erro: err.message };
    if (err.detalhes) corpo.detalhes = err.detalhes;
    return res.status(err.status).json(corpo);
  }

  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido' });
  if (err.type === 'entity.too.large')    return res.status(413).json({ erro: 'Corpo da requisição grande demais' });
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ erro: 'Requisição inválida' });
  }

  switch (err.code) {
    case 'ER_DUP_ENTRY':
      return res.status(409).json({ erro: 'Já existe um registro com estes dados' });
    case 'ER_ROW_IS_REFERENCED_2':
      return res.status(409).json({ erro: 'Não é possível excluir: existem registros vinculados a este item' });
    case 'ER_NO_REFERENCED_ROW_2':
      return res.status(400).json({ erro: 'Referência inválida: o registro relacionado não existe' });
  }

  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
}

module.exports = { HttpError, naoEncontrado, tratarErros };
