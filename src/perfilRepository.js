const db = require('./conexao');

const perfilRepository = {

  async resumo(iduser) {
    const [rows] = await db.execute(
      `SELECT
         (SELECT COUNT(*) FROM Membro        WHERE idmembro = ?) AS grupos,
         (SELECT COUNT(*) FROM SessaoEstudo  WHERE iduser   = ?) AS sessoes,
         (SELECT COUNT(*) FROM Forum         WHERE iduser   = ?)
       + (SELECT COUNT(*) FROM Comentarios   WHERE iduser   = ?) AS participacoes`,
      [iduser, iduser, iduser, iduser]
    );
    const r = rows[0];
    return { grupos: Number(r.grupos), sessoes: Number(r.sessoes), participacoes: Number(r.participacoes) };
  },

  async atividadesRecentes(iduser, limite = 5) {
    const n = Math.min(Math.max(parseInt(limite, 10) || 5, 1), 20);
    const [rows] = await db.execute(
      `(SELECT 'post' AS tipo, f.topico AS texto, f.data AS quando
          FROM Forum f WHERE f.iduser = ?)
       UNION ALL
       (SELECT 'comentario', p.topico, c.data
          FROM Comentarios c JOIN Forum p ON p.idpost = c.idpost WHERE c.iduser = ?)
       UNION ALL
       (SELECT 'sessao', d.nome, CAST(s.data AS DATETIME)
          FROM SessaoEstudo s JOIN Disciplina d ON d.iddisciplina = s.disciplina WHERE s.iduser = ?)
       ORDER BY quando DESC
       LIMIT ${n}`,
      [iduser, iduser, iduser]
    );
    return rows;
  },

};

module.exports = perfilRepository;