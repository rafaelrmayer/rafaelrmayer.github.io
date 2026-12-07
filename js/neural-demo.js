/* Demonstração pública e local; não registra escolhas nem consulta uma API. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const locale = document.documentElement.lang.split('-')[0];
  const translations = {
    en: {
      phrases: ['I want to eat.', 'I want to play Zelda: Ocarina of Time.', 'I want to rest.', 'I want to draw.', 'I want to listen to a story.'],
      selected: text => `You selected “${text}” Select Rank suggestions to use this activity as context.`,
      ranked: text => `Suggestions calculated in this browser. First card: ${text} All options remain available.`,
      error: 'Could not rank suggestions. You can still select cards.',
      reset: 'Demo reset. Choose the context and select Rank suggestions.',
      fixed: text => `You selected “${text}” The last activity was cleared.`
    },
    fr: {
      phrases: ['Je veux manger.', 'Je veux jouer à Zelda: Ocarina of Time.', 'Je veux me reposer.', 'Je veux dessiner.', 'Je veux écouter une histoire.'],
      selected: text => `Vous avez sélectionné « ${text} » Sélectionnez Classer les suggestions pour utiliser cette activité comme contexte.`,
      ranked: text => `Suggestions calculées dans ce navigateur. Première carte : ${text} Toutes les options restent disponibles.`,
      error: 'Impossible de classer les suggestions. Vous pouvez continuer à choisir des cartes.',
      reset: 'Démo réinitialisée. Choisissez le contexte, puis sélectionnez Classer les suggestions.',
      fixed: text => `Vous avez sélectionné « ${text} » La dernière activité a été effacée.`
    }
  };
  const copy = translations[locale];
  const phrases = copy?.phrases ?? window.BiaCardModel.phrases;
  const icons = ['🍽️', '🎮', '🛋️', '🎨', '📖'];
  let order = [0,1,2,3,4];
  function render(ranked) {
    const list = el('demoCards');
    list.replaceChildren();
    order.forEach((id,index) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const icon = document.createElement('span');
      icon.className = 'demo-card-icon'; icon.textContent = icons[id]; icon.setAttribute('aria-hidden','true');
      const text = document.createElement('span'); text.textContent = phrases[id];
      const rank = document.createElement('span'); rank.className = 'demo-rank';
      rank.textContent = ranked ? String(index+1).padStart(2,'0') : '—';
      rank.setAttribute('aria-hidden','true');
      button.append(icon,text,rank); button.dataset.cardId = String(id);
      button.addEventListener('click', () => {
        el('demoLast').value = String(id);
        el('demoStatus').textContent = copy?.selected(phrases[id]) ?? 'Você selecionou “' + phrases[id] + '”. Clique em ordenar para usar essa atividade como contexto.';
      });
      item.appendChild(button); list.appendChild(item);
    });
  }
  el('demoForm').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const last = el('demoLast').value;
      order = window.BiaCardInference.order(window.BiaCardModel, Number(el('demoPeriod').value), last === '' ? null : Number(last));
      render(true);
      el('demoStatus').textContent = copy?.ranked(phrases[order[0]]) ?? 'Sugestões calculadas neste navegador. Primeiro cartão: ' + phrases[order[0]] + ' Todas as opções continuam disponíveis.';
    } catch {
      el('demoStatus').textContent = copy?.error ?? 'Não foi possível calcular. Você pode continuar escolhendo os cartões.';
    }
  });
  el('demoReset').addEventListener('click', () => {
    el('demoForm').reset(); order = [0,1,2,3,4]; render(false);
    el('demoStatus').textContent = copy?.reset ?? 'Demonstração reiniciada. Escolha o contexto e clique em ordenar.';
  });
  document.querySelectorAll('[data-demo-fixed]').forEach(button => button.addEventListener('click', () => {
    el('demoLast').value = '';
    el('demoStatus').textContent = copy?.fixed(button.textContent) ?? 'Você selecionou “' + button.textContent + '”. O contexto de última atividade foi limpo.';
  }));
  render(false);
})();
