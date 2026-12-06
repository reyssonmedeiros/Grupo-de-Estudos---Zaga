// Controllers das PÁGINAS: buscam o que a view precisa e chamam res.render.
// (Os controllers da API ficam nos outros arquivos desta pasta e respondem JSON.)
const perfilRepo = require('../src/perfilRepository');
const { tempoRelativo } = require('../utils/datas');

// Como cada tipo de atividade aparece na lista do perfil.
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