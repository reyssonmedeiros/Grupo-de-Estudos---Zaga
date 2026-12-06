const db = require('./conexao');

const usuarioRepository = {

  // MUDANÇA: aceita `bio` (opcional). Default null para não estourar o bind
  // do mysql2, que rejeita `undefined`.
  async criar({ nome, nascimento, email, senha, foto = null, bio = null }) {
    const [result] = await db.execute(
      'INSERT INTO Usuario (nome, nascimento, email, senha, foto, bio) VALUES (?, ?, ?, ?, ?, ?)',
      [nome, nascimento, email, senha, foto, bio]
    );
    return result.insertId;
  },

  // MUDANÇA: `bio` incluída nos SELECTs. A coluna `senha` continua de fora.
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

  // Único método que devolve `senha` (hash) — existe para o login. Nunca
  // devolva esse resultado direto ao cliente.
  async buscarPorEmail(email) {
    const [rows] = await db.execute(
      'SELECT * FROM Usuario WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  // MUDANÇA: `bio` entra no UPDATE. `bio = COALESCE(?, bio)` significa:
  //   - bio omitida/null  -> mantém o valor atual (assim chamadores antigos,
  //     como o src/index.test.js, que não conhecem `bio`, não apagam nada);
  //   - bio '' (string vazia) -> limpa a bio.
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
