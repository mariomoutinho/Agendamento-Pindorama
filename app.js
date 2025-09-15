/** Tabela oficial (duração + valores em R$) */
const TABELA = {
  "Massagem Ayurvédica":       { duracao: 90,  avulso: 200, p4: 720,  p10: 1600 },
  "Massoterapia (diversas Técnicas)": { duracao: 60,  avulso: 150, p4: 540,  p10: 1200 },
  "Acupuntura":                { duracao: 60,  avulso: 150, p4: 540,  p10: 1200 },
  "Massagem Relaxante com pedras quentes": { duracao: 60,  avulso: 120,  p4: 430,  p10: 960  },
  "Manipulação Vertebral":     { duracao: 60,  avulso: 120, p4: 430,  p10: 960  },
  "Quick Massage / Liberação Miofascial": { duracao: 30,  avulso: 100, p4: 360,  p10: 800  },
  "Reflexologia Podal":        { duracao: 45,  avulso: 80,  p4: 280,  p10: 640  },
  "Ventosaterapia":            { duracao: 45,  avulso: 80,  p4: 280,  p10: 640  },
  "Moxabustão":                { duracao: 40,  avulso: 70,  p4: 250,  p10: 560  },
  "Auriculoterapia":           { duracao: 30,  avulso: 70,  p4: 250,  p10: 560  },
  "Reiki":                     { duracao: 40,  avulso: 60,  p4: 220,  p10: 480  },
  "Arteterapia":               { duracao: 60,  avulso: 120, p4: 430,  p10: 960  },
  "Combos Terapêuticos (personalizado)": { duracao: null, avulso: null, p4: null, p10: null }
};

const PHONE_WHATS = "5581992579809"; // +55 81 99257-9809
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];

const radiosPacote = $$('input[name="pacote"]');
const sResumo = $('#s-resumo');
const sDuracao = $('#s-duracao');
const sPacote = $('#s-pacote');
const sPreco = $('#s-preco');
const tabelaList = $('#tabela');
const alertCombo = $('#alert-combo');
const servicosWrap = $('#servicos');

/** Renderiza as opções de práticas como CHECKBOX pills padronizadas */
function renderServicos(){
  const frag = document.createDocumentFragment();
  Object.keys(TABELA).forEach(nome => {
    const label = document.createElement('label');
    label.className = 'pill';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'servicos';
    input.value = nome;
    const span = document.createElement('span');
    span.textContent = nome;  // texto visível
    label.appendChild(input);
    label.appendChild(span);
    frag.appendChild(label);
  });
  servicosWrap.appendChild(frag);
}

/** Preenche lista lateral com a tabela completa */
function renderTabela(){
  const items = Object.entries(TABELA)
    .filter(([nome]) => !nome.startsWith('Combos'))
    .map(([nome, d]) => {
      return `<li><strong>${nome}</strong> — ${d.duracao} min · Avulso ${brl.format(d.avulso)} · P4 ${brl.format(d.p4)} · P10 ${brl.format(d.p10)}</li>`;
    })
    .join('');
  tabelaList.innerHTML = items + `<li><strong>Combos Terapêuticos (personalizado)</strong> — valores sob consulta</li>`;
}

/** Atualiza resumo e preço quando trocar práticas/pacote */
function updateResumo(){
  const selecionados = $$('input[name="servicos"]:checked').map(i => i.value);
  const pacote = radiosPacote.find(r=>r.checked)?.value || 'avulso';

  sPacote.textContent = pacoteLabel(pacote);

  if(selecionados.length === 0){
    sResumo.textContent = '—';
    sDuracao.textContent = '—';
    sPreco.textContent = '—';
    alertCombo.hidden = true;
    return;
  }

  sResumo.textContent = selecionados.join(', ');

  const temCombo = selecionados.some(n => n.startsWith('Combos'));
  if(temCombo){
    alertCombo.hidden = false;
    sDuracao.textContent = '—';
    sPreco.textContent = 'Sob consulta';
    return;
  } else {
    alertCombo.hidden = true;
  }

  const totalMin = selecionados.reduce((acc, nome) => acc + (TABELA[nome]?.duracao || 0), 0);
  const totalPreco = selecionados.reduce((acc, nome) => acc + (TABELA[nome]?.[pacote] || 0), 0);

  sDuracao.textContent = `${totalMin} min`;
  sPreco.textContent = brl.format(totalPreco);
}

function pacoteLabel(key){
  return key === 'avulso' ? 'Avulso' : (key === 'p4' ? 'Pacote 4 sessões' : 'Pacote 10 sessões');
}

/** Define data mínima = hoje (usa a data local do dispositivo) */
function setMinDateToday(){
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth()+1).padStart(2,'0');
  const dd = String(now.getDate()).padStart(2,'0');
  $('#data').min = `${yyyy}-${mm}-${dd}`;
}

/** Gera mensagem e abre WhatsApp */
function gerarWhatsapp(){
  const nome = $('#nome').value || 'Olá';
  const selecionados = $$('input[name="servicos"]:checked').map(i => i.value);
  const pacote = pacoteLabel(($('input[name="pacote"]:checked')||{}).value || 'avulso');
  const data = $('#data').value || 'data a combinar';
  const hora = $('#hora').value || 'horário a combinar';
  const preco = $('#s-preco').textContent || 'Sob consulta';
  const duracao = $('#s-duracao').textContent || '—';
  const obs = $('#obs').value || '—';

  const lista = selecionados.length ? selecionados.map(s => `- ${s}`).join('\n') : '- Prática(s) a definir';

  const msg = `${nome} gostaria de agendar:
${lista}
Pacote: ${pacote}
Quando: ${data} às ${hora}
Duração total: ${duracao}
Valor indicado: ${preco}

Observações: ${obs}
`;

  const url = `https://wa.me/${PHONE_WHATS}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank', 'noopener');
}

document.addEventListener('DOMContentLoaded', () => {
  renderServicos();
  renderTabela();
  setMinDateToday();
  updateResumo();

  servicosWrap.addEventListener('change', updateResumo);
  $$('input[name="pacote"]').forEach(r => r.addEventListener('change', updateResumo));
  $('#btn-whats').addEventListener('click', gerarWhatsapp);
});
