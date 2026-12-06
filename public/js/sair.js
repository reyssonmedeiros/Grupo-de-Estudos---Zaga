// Botão "Sair" do menu: encerra a sessão na API e volta para a página inicial.
document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-sair]');
  if (!botao) return;
  evento.preventDefault();
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  } finally {
    window.location.href = '/';
  }
});