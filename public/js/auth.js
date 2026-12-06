// Login e cadastro: enviam o formulário para a API com fetch (sem recarregar a página).
//
// Este arquivo é carregado DEPOIS de validacoes.js e formularios.js. Se a
// validação do navegador já barrou o envio (preventDefault), não fazemos nada.
(function () {
  // Campo devolvido pela API -> id do <span> de erro correspondente na tela.
  const SPANS_LOGIN    = { email: 'loginEmailErro', senha: 'loginSenhaErro' };
  const SPANS_CADASTRO = { nome: 'nomeErro', email: 'emailErro', nascimento: 'dataNascimentoErro', senha: 'senhaSugestao' };

  // POST em JSON. Nunca lança: falha de rede vira { ok: false, dados: { erro } }.
  async function postar(url, corpo) {
    let resposta;
    try {
      resposta = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
      });
    } catch (_) {
      return { ok: false, status: 0, dados: { erro: 'Não foi possível conectar ao servidor. Tente novamente.' } };
    }
    let dados = {};
    try { dados = await resposta.json(); } catch (_) { /* 204 ou corpo vazio */ }
    return { ok: resposta.ok, status: resposta.status, dados };
  }

  // Mostra os erros da API sob cada campo; o que não tiver campo vai para a
  // mensagem geral do formulário. Usa textContent (nunca innerHTML).
  function mostrarErros(resposta, spans, idMensagemGeral) {
    let algumNoCampo = false;
    const detalhes = resposta.dados && resposta.dados.detalhes;
    if (Array.isArray(detalhes)) {
      for (const d of detalhes) {
        const el = spans[d.campo] && document.getElementById(spans[d.campo]);
        if (el) { el.textContent = d.mensagem; algumNoCampo = true; }
      }
    }
    if (!algumNoCampo) {
      document.getElementById(idMensagemGeral).textContent =
        (resposta.dados && resposta.dados.erro) || 'Algo deu errado. Tente novamente.';
    }
  }

  // Liga um formulário: roda `acao` no envio, evita clique duplo e respeita a
  // validação que já barrou o envio.
  function ligar(idForm, acao) {
    const form = document.getElementById(idForm);
    if (!form) return;
    const botao = form.querySelector('button[type="submit"], button:not([type])');

    form.addEventListener('submit', async (evento) => {
      const jaBarrado = evento.defaultPrevented;
      evento.preventDefault();          // o envio é sempre por fetch
      if (jaBarrado) return;

      if (botao) botao.disabled = true;
      try {
        await acao(form);
      } finally {
        if (botao) botao.disabled = false;
      }
    });
  }

  // ---- Login ----
  ligar('formLogin', async (form) => {
    document.getElementById('loginFormErro').textContent = '';
    const email = form.elements.email.value.trim();
    const senha = form.elements.senha.value;

    const r = await postar('/api/auth/login', { email, senha });
    if (r.ok) { window.location.href = '/aluno'; return; }
    mostrarErros(r, SPANS_LOGIN, 'loginFormErro');
  });

  // ---- Cadastro ----
  ligar('formCadastro', async (form) => {
    document.getElementById('cadastroFormErro').textContent = '';
    const e = form.elements;
    const corpo = {
      nome: e.nome.value.trim(),
      email: e.email.value.trim(),
      nascimento: e.nascimento.value,
      senha: e.senha.value,
    };
    const bio = e.bio.value.trim();
    if (bio) corpo.bio = bio;           // bio vazia: omite (a API a aceita ausente)

    const r = await postar('/api/usuarios', corpo);
    if (!r.ok) {
      if (r.status === 409) {           // e-mail já cadastrado
        document.getElementById('emailErro').textContent = r.dados.erro;
      } else {
        mostrarErros(r, SPANS_CADASTRO, 'cadastroFormErro');
      }
      return;
    }

    // Conta criada: já entra com ela. Se o login falhar, manda para a tela de login.
    const l = await postar('/api/auth/login', { email: corpo.email, senha: corpo.senha });
    window.location.href = l.ok ? '/aluno' : '/login';
  });
})();