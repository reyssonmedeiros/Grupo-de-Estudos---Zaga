const { HttpError } = require('./erros');

// Exige sessão válida. A identidade vem SEMPRE da sessão (req.iduser), nunca do
// corpo/URL — é isso que impede alguém de agir "em nome de" outro usuário.
function exigirLogin(req, res, next) {
  const iduser = req.session && req.session.iduser;
  if (!iduser) throw new HttpError(401, 'Faça login para continuar');
  req.iduser = iduser;
  next();
}

module.exports = { exigirLogin };
