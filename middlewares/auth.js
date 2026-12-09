const { HttpError } = require('./erros');

function exigirLogin(req, res, next) {
  const iduser = req.session && req.session.iduser;
  if (!iduser) throw new HttpError(401, 'Faça login para continuar');
  req.iduser = iduser;
  next();
}

module.exports = { exigirLogin };
