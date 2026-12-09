(function () {
  const SPANS_LOGIN    = { email: 'loginEmailErro', senha: 'loginSenhaErro' };
  const SPANS_CADASTRO = { nome: 'nomeErro', email: 'emailErro', nascimento: 'dataNascimentoErro', senha: 'senhaSugestao' };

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
    try { dados = await resposta.json(); } catch (_) {  }
    return { ok: resposta.ok, status: resposta.status, dados };
  }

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

  function ligar(idForm, acao) {
    const form = document.getElementById(idForm);
    if (!form) return;
    const botao = form.querySelector('button[type="submit"], button:not([type])');

    form.addEventListener('submit', async (evento) => {
      const jaBarrado = evento.defaultPrevented;
      evento.preventDefault();
      if (jaBarrado) return;

      if (botao) botao.disabled = true;
      try {
        await acao(form);
      } finally {
        if (botao) botao.disabled = false;
      }
    });
  }

  ligar('formLogin', async (form) => {
    document.getElementById('loginFormErro').textContent = '';
    const email = form.elements.email.value.trim();
    const senha = form.elements.senha.value;

    const r = await postar('/api/auth/login', { email, senha });
    if (r.ok) { window.location.href = '/aluno'; return; }
    mostrarErros(r, SPANS_LOGIN, 'loginFormErro');
  });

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
    if (bio) corpo.bio = bio;

    const r = await postar('/api/usuarios', corpo);
    if (!r.ok) {
      if (r.status === 409) {
        document.getElementById('emailErro').textContent = r.dados.erro;
      } else {
        mostrarErros(r, SPANS_CADASTRO, 'cadastroFormErro');
      }
      return;
    }

    const l = await postar('/api/auth/login', { email: corpo.email, senha: corpo.senha });
    window.location.href = l.ok ? '/aluno' : '/login';
  });
})();