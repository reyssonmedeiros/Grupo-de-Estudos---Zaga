const perfilRepo = require('../src/perfilRepository');
const { tempoRelativo } = require('../utils/datas');

const ATIVIDADES = {
  post:       { icone: '📝', titulo: (t) => `Criou o tópico “${t}”` },
  comentario: { icone: '💬', titulo: (t) => `Comentou em “${t}”` },
  sessao:     { icone: '📚', titulo: (t) => `Estudou ${t}` },
};

async function aluno(req, res) {
  const [resumo, recentes] = await Promise.all([
    perfilRepo.resumo(req.iduser),
    perfilRepo.atividadesRecentes(req.iduser, 5),
  ]);

  const atividades = recentes.map((a) => ({
    icone: ATIVIDADES[a.tipo].icone,
    titulo: ATIVIDADES[a.tipo].titulo(a.texto),
    quando: tempoRelativo(new Date(a.quando), { apenasDia: a.tipo === 'sessao' }),
  }));

  res.render('aluno', { resumo, atividades });
}

module.exports = { aluno };