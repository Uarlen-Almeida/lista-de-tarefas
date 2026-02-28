/**
 * Lista de Tarefas (To-Do) — JavaScript puro com localStorage
 * Chave do localStorage: tarefas_v1
 */

const CHAVE_STORAGE = 'tarefas_v1';
const MAX_TEXTO_ARIA = 30;

/** @type {Array<{ id: string, texto: string, concluida: boolean }>} */
let tarefas = [];

// Referências ao DOM (preenchidas ao init)
let formNovaTarefa;
let inputNovaTarefa;
let listaTarefas;
let elStatus;
let elContador;
let btnLimparConcluidas;

/**
 * Carrega as tarefas do localStorage.
 * Usa try/catch no JSON.parse; em falha retorna [] e limpa a chave corrompida.
 * @returns {Array<{ id: string, texto: string, concluida: boolean }>}
 */
function carregarTarefas() {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    if (dados === null) return [];
    const parsed = JSON.parse(dados);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (_) {
    localStorage.removeItem(CHAVE_STORAGE);
    return [];
  }
}

/**
 * Salva o array de tarefas no localStorage.
 * Chamada após add, toggle, remove ou limpar concluídas.
 */
function salvarTarefas() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(tarefas));
}

/**
 * Atualiza a mensagem de status (elemento com role="status" e aria-live="polite").
 * @param {string} mensagem
 */
function atualizarStatus(mensagem) {
  if (elStatus) elStatus.textContent = mensagem;
}

/**
 * Atualiza o contador "X pendentes / Y concluídas".
 */
function atualizarContador() {
  if (!elContador) return;
  const pendentes = tarefas.filter(function (t) { return !t.concluida; }).length;
  const concluidas = tarefas.filter(function (t) { return t.concluida; }).length;
  elContador.textContent = pendentes + ' pendentes / ' + concluidas + ' concluídas';
}

/**
 * Trunca texto para aria-label (máx. MAX_TEXTO_ARIA caracteres).
 * @param {string} texto
 * @returns {string}
 */
function truncarParaAria(texto) {
  if (typeof texto !== 'string') return '';
  if (texto.length <= MAX_TEXTO_ARIA) return texto;
  return texto.slice(0, MAX_TEXTO_ARIA) + '…';
}

/**
 * Renderiza a lista no DOM: limpa o container e recria os itens com createElement + textContent.
 * Cada item tem data-id e classes; texto da tarefa sempre via textContent.
 * Atualiza contador e mensagem "Lista vazia" quando aplicável.
 */
function renderizarTarefas() {
  if (!listaTarefas) return;

  listaTarefas.innerHTML = '';

  if (tarefas.length === 0) {
    atualizarStatus('Lista vazia. Adicione uma tarefa.');
    atualizarContador();
    return;
  }

  // Não limpa a mensagem de status quando há itens (preserva "Tarefa removida.", etc.)

  tarefas.forEach(function (tarefa) {
    const li = document.createElement('li');
    li.className = 'tarefa-item' + (tarefa.concluida ? ' concluida' : '');
    li.setAttribute('data-id', tarefa.id);

    const btnToggle = document.createElement('button');
    btnToggle.type = 'button';
    btnToggle.className = 'btn-toggle';
    btnToggle.setAttribute('aria-label', tarefa.concluida ? 'Marcar como pendente' : 'Marcar como concluída');
    btnToggle.textContent = tarefa.concluida ? '↩' : '✓';

    const spanTexto = document.createElement('span');
    spanTexto.className = 'tarefa-texto';
    spanTexto.textContent = tarefa.texto;

    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'btn-remover';
    btnRemover.setAttribute('aria-label', 'Remover tarefa: ' + truncarParaAria(tarefa.texto));
    btnRemover.textContent = 'Remover';

    li.appendChild(btnToggle);
    li.appendChild(spanTexto);
    li.appendChild(btnRemover);
    listaTarefas.appendChild(li);
  });

  atualizarContador();
}

/**
 * Adiciona uma nova tarefa a partir do valor do input.
 * Se vazio, mostra "Digite uma tarefa" e retorna.
 * Senão: cria objeto, push, salvar, renderizar, limpar input, focar input, mensagem "Tarefa adicionada!".
 */
function adicionarTarefa() {
  const texto = inputNovaTarefa ? inputNovaTarefa.value.trim() : '';
  if (texto === '') {
    atualizarStatus('Digite uma tarefa.');
    return;
  }

  const id = Date.now() + '-' + Math.random().toString(36).slice(2);
  tarefas.push({ id: id, texto: texto, concluida: false });
  salvarTarefas();
  renderizarTarefas();

  inputNovaTarefa.value = '';
  inputNovaTarefa.focus();
  atualizarStatus('Tarefa adicionada!');
}

/**
 * Alterna o estado concluída da tarefa com o id dado.
 * @param {string} id
 */
function alternarConclusao(id) {
  const t = tarefas.find(function (el) { return el.id === id; });
  if (t) {
    t.concluida = !t.concluida;
    salvarTarefas();
    renderizarTarefas();
  }
}

/**
 * Remove a tarefa com o id dado.
 * @param {string} id
 */
function removerTarefa(id) {
  tarefas = tarefas.filter(function (t) { return t.id !== id; });
  salvarTarefas();
  renderizarTarefas();
  atualizarStatus('Tarefa removida.');
}

/**
 * Remove todas as tarefas concluídas. Pode pedir confirm() antes.
 */
function limparConcluidas() {
  const concluidas = tarefas.filter(function (t) { return t.concluida; });
  if (concluidas.length === 0) {
    atualizarStatus('Nenhuma tarefa concluída para remover.');
    return;
  }
  if (!confirm('Remover ' + concluidas.length + ' tarefa(s) concluída(s)?')) return;
  tarefas = tarefas.filter(function (t) { return !t.concluida; });
  salvarTarefas();
  renderizarTarefas();
  atualizarStatus('Concluídas removidas.');
}

/**
 * Delegação de eventos: um único listener no container da lista.
 * Usa e.target.closest para identificar .tarefa-item, .btn-remover ou .btn-toggle / .tarefa-texto.
 */
function setupDelegacaoLista() {
  if (!listaTarefas) return;
  listaTarefas.addEventListener('click', function (e) {
    const item = e.target.closest('.tarefa-item');
    if (!item) return;
    const id = item.getAttribute('data-id');
    if (!id) return;

    if (e.target.closest('.btn-remover')) {
      removerTarefa(id);
      return;
    }
    if (e.target.closest('.btn-toggle') || e.target.closest('.tarefa-texto')) {
      alternarConclusao(id);
    }
  });
}

/**
 * Inicialização: referências DOM, carregar tarefas, renderizar, form submit, botão limpar, ano no footer.
 */
function init() {
  formNovaTarefa = document.getElementById('form-nova-tarefa');
  inputNovaTarefa = document.getElementById('nova-tarefa');
  listaTarefas = document.getElementById('lista-tarefas');
  elStatus = document.getElementById('status');
  elContador = document.getElementById('contador');
  btnLimparConcluidas = document.getElementById('btn-limpar-concluidas');

  tarefas = carregarTarefas();
  renderizarTarefas();
  setupDelegacaoLista();

  if (formNovaTarefa) {
    formNovaTarefa.addEventListener('submit', function (e) {
      e.preventDefault();
      adicionarTarefa();
    });
  }

  if (btnLimparConcluidas) {
    btnLimparConcluidas.addEventListener('click', limparConcluidas);
  }

  var anoEl = document.getElementById('ano');
  if (anoEl) anoEl.textContent = new Date().getFullYear();
}

init();
