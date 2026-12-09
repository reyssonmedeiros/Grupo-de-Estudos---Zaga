const db = require('./conexao');

const usuarioRepository = {

  async criar({ nome, nascimento, email, senha, foto = null, bio = null }) {
    const [result] = await db.execute(
      'INSERT INTO Usuario (nome, nascimento, email, senha, foto, bio) VALUES (?, ?, ?, ?, ?, ?)',
      [nome, nascimento, email, senha, foto, bio]
    );
    return result.insertId;
  },

  async listarTodos() {
    const [rows] = await db.execute(
      'SELECT iduser, nome, nascimento, email, foto, bio FROM Usuario'
    );
    return rows;
  },

  async buscarPorId(id) {
    const [rows] = await db.execute(
      'SELECT iduser, nome, nascimento, email, foto, bio FROM Usuario WHERE iduser = ?',
      [id]
    );
    return rows[0] || null;
  },

  async buscarPorEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM Usuario WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  async atualizar(id, { nome, nascimento, foto, bio = null }) {
    const [result] = await db.execute(
      'UPDATE Usuario SET nome = ?, nascimento = ?, foto = ?, bio = COALESCE(?, bio) WHERE iduser = ?',
      [nome, nascimento, foto, bio, id]
    );
    return result.affectedRows;
  },

  async deletar(id) {
    const [result] = await db.execute(
      'DELETE FROM Usuario WHERE iduser = ?',
      [id]
    );
    return result.affectedRows;
  },

};

module.exports = usuarioRepository;
