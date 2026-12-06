const db = require('./conexao');

const perfilRepository = {

  // Números do perfil numa única consulta. "participacoes" = posts + comentários.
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

  // Últimas ações do usuário, da mais recente para a mais antiga:
  //   post       -> criou um tópico (texto = título do tópico)
  //   comentario -> comentou num tópico (texto = título do tópico)
  //   sessao     -> registrou uma sessão de estudo (texto = nome da disciplina)
  // Sessão só tem DATA (sem hora); vira meia-noite daquele dia, e a tela
  // mostra só "Hoje/Ontem/Há N dias" para ela.
  async atividadesRecentes(iduser, limite = 5) {
    // LIMIT não aceita placeholder de forma confiável no execute(); como o valor
    // é sempre um inteiro que nós mesmos validamos aqui, é seguro embuti-lo.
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