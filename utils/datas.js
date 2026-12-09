function hoje() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function normalizarHora(h) {
  return h && h.length === 5 ? `${h}:00` : h;
}

function tempoRelativo(quando, { apenasDia = false, agora = new Date() } = {}) {
  const inicioDoDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dias = Math.round((inicioDoDia(agora) - inicioDoDia(quando)) / 86400000);

  if (apenasDia || dias >= 1) {
    if (dias <= 0) return 'Hoje';
    if (dias === 1) return 'Ontem';
    if (dias < 30) return `Há ${dias} dias`;
    const dd = String(quando.getDate()).padStart(2, '0');
    const mm = String(quando.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${quando.getFullYear()}`;
  }

  const minutos = Math.floor((agora - quando) / 60000);
  if (minutos < 1) return 'Agora mesmo';
  if (minutos < 60) return `Há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  return horas === 1 ? 'Há 1 hora' : `Há ${horas} horas`;
}

module.exports = { hoje, normalizarHora, tempoRelativo };