/**
 * APLICAÇÃO PRINCIPAL - REDE RAÍZES DO NORDESTE
 * Sistema Front-End Omnichannel (App, Totem e Web)
 */

import { UNIDADES, CATEGORIAS, PRODUTOS, PROMOCOES_CAMPANHAS, RECOMPENSAS_FIDELIDADE } from './mockData.js';

// Estado global da aplicação
const state = {
  canalAtual: 'app', // 'app' | 'totem' | 'web'
  unidadeSelecionada: UNIDADES[0].id,
  categoriaAtiva: 'todos',
  termoBusca: '',
  carrinho: [],
  usuarioAutenticado: {
    logado: false,
    nome: '',
    email: '',
    cpf: '',
    idade: null,
    telefone: '',
    nivel: 'Visitante',
    anonimizado: false
  },
  pontosFidelidadeUsuario: 0,
  descontoAplicado: 0,
  recompensaSelecionada: null,
  campanhaSelecionada: null,
  pedidoAtual: null,
  statusTimer: null,
  logsAuditoria: [
    { horario: '08:15', ator: 'Gerente (Recife)', acao: 'Conferência de estoque local concluída', tipo: 'Operacional' },
    { horario: '09:42', ator: 'Sistema LGPD', acao: 'Consentimento explícito registrado (Titular ID #842)', tipo: 'Privacidade' },
    { horario: '11:20', ator: 'Atendente Balcão', acao: 'Aplicação de desconto promocional auditada (-R$ 5,00)', tipo: 'Sensível' }
  ],
  lgpdConsentimento: {
    essenciais: true,
    fidelidade: true,
    marketing: false,
    definido: false
  }
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  carregarConsentimentoLGPD();
  configurarEventosCanais();
  renderizarSeletorUnidades();
  renderizarCampanhas();
  renderizarCategorias();
  renderizarProdutos();
  renderizarRecompensasFidelidade();
  atualizarHeaderUsuario();
  configurarEventosGerais();
  atualizarInterfaceCanal();
});

// ----------------------------------------------------
// 1. GESTÃO DE CANAIS (APP / TOTEM / WEB)
// ----------------------------------------------------
function configurarEventosCanais() {
  const botoesCanal = document.querySelectorAll('[data-canal]');
  botoesCanal.forEach(btn => {
    btn.addEventListener('click', () => {
      const novoCanal = btn.dataset.canal;
      state.canalAtual = novoCanal;
      
      botoesCanal.forEach(b => b.classList.remove('active', 'bg-amber-600', 'text-white'));
      btn.classList.add('active', 'bg-amber-600', 'text-white');
      
      atualizarInterfaceCanal();
    });
  });
}

function atualizarInterfaceCanal() {
  const container = document.getElementById('app-container');
  const bannerCanal = document.getElementById('canal-info-banner');
  
  if (state.canalAtual === 'app') {
    container.className = 'max-w-md mx-auto bg-stone-50 min-h-screen shadow-2xl border-x border-stone-200 transition-all duration-300 pb-24';
    bannerCanal.innerHTML = `
      <div class="flex items-center justify-between text-xs bg-amber-100 text-amber-900 px-3 py-1.5 border-b border-amber-200">
        <span>📱 <strong>Modo Aplicativo Mobile:</strong> Abordagem Mobile-first, pedidos antecipados, promoções e fidelização.</span>
      </div>
    `;
  } else if (state.canalAtual === 'totem') {
    container.className = 'max-w-4xl mx-auto bg-white min-h-screen shadow-2xl rounded-2xl border-4 border-amber-800 transition-all duration-300 pb-24';
    bannerCanal.innerHTML = `
      <div class="flex items-center justify-between text-sm bg-orange-700 text-white px-4 py-2 rounded-t-lg">
        <span>🖥️ <strong>Modo Totem de Autoatendimento:</strong> Alvos de toque ampliados (48px+), fluxo ágil na loja física com identificação opcional.</span>
        <span class="bg-black/30 px-2 py-0.5 rounded text-xs">Autoatendimento Loja</span>
      </div>
    `;
  } else {
    container.className = 'max-w-6xl mx-auto bg-white min-h-screen shadow-lg border border-stone-200 transition-all duration-300 pb-24';
    bannerCanal.innerHTML = `
      <div class="flex items-center justify-between text-xs bg-emerald-100 text-emerald-900 px-4 py-1.5 border-b border-emerald-200">
        <span>💻 <strong>Modo Web / Desktop:</strong> Layout responsivo em grade expandida para navegadores desktop e retirada rápida (Pick-up).</span>
      </div>
    `;
  }

  renderizarProdutos();
}

// ----------------------------------------------------
// 2. CADASTRO E AUTENTICAÇÃO DE USUÁRIOS (RF OBRIGATÓRIO)
// ----------------------------------------------------
function atualizarHeaderUsuario() {
  const labelHeader = document.getElementById('label-usuario-header');
  const infoClube = document.getElementById('fidelidade-info-cliente');

  if (state.usuarioAutenticado.logado) {
    const primeiroNome = state.usuarioAutenticado.nome.split(' ')[0];
    if (labelHeader) labelHeader.textContent = primeiroNome;
    if (infoClube) {
      infoClube.textContent = `Cliente: ${state.usuarioAutenticado.nome} (${state.usuarioAutenticado.cpf}) • ${state.usuarioAutenticado.nivel}`;
    }
  } else {
    if (labelHeader) labelHeader.textContent = 'Entrar / Cadastrar';
    if (infoClube) {
      infoClube.textContent = 'Visitante Não Autenticado • Faça login ou cadastre-se para acumular pontos';
    }
  }
}

function abrirModalAutenticacao(abaInicial = 'login', irParaCheckoutAposAuth = false) {
  const modal = document.getElementById('modal-auth-container');
  if (!modal) return;

  modal.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <div class="flex items-center gap-2">
            <span class="text-2xl">👤</span>
            <div>
              <h3 class="font-extrabold text-stone-900 text-base">Identificação e Cadastro</h3>
              <p class="text-[11px] text-stone-500">Acesso multicanal • Raízes do Nordeste</p>
            </div>
          </div>
          <button id="btn-fechar-modal-auth" class="text-stone-400 hover:text-stone-700 text-2xl font-bold">&times;</button>
        </div>

        <!-- Seletor de Aba: Login vs Cadastro -->
        <div class="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-xl my-4 text-xs font-bold">
          <button id="tab-auth-login" class="py-2 rounded-lg transition ${abaInicial === 'login' ? 'bg-amber-700 text-white shadow' : 'text-stone-600'}">
            Entrar (Login)
          </button>
          <button id="tab-auth-cadastro" class="py-2 rounded-lg transition ${abaInicial === 'cadastro' ? 'bg-amber-700 text-white shadow' : 'text-stone-600'}">
            Criar Conta (Cadastro)
          </button>
        </div>

        <!-- Conteúdo Aba Login -->
        <form id="form-auth-login" class="space-y-3 text-xs ${abaInicial === 'login' ? '' : 'hidden'}">
          ${state.usuarioAutenticado.logado ? `
            <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 space-y-1">
              <div class="font-bold">✅ Sessão Ativa</div>
              <div><strong>Nome:</strong> ${state.usuarioAutenticado.nome}</div>
              <div><strong>CPF Mascarado (LGPD):</strong> ${state.usuarioAutenticado.cpf}</div>
              <div><strong>E-mail:</strong> ${state.usuarioAutenticado.email}</div>
              <button type="button" id="btn-encerrar-sessao" class="mt-2 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-lg text-[11px]">
                Sair da Conta (Logout)
              </button>
            </div>
          ` : ''}

          <div>
            <label class="block font-bold text-stone-700 mb-1">E-mail ou CPF *</label>
            <input type="text" id="login-identificador" required placeholder="Ex: cliente@email.com ou 000.000.000-00" value="mariaclara@email.com" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
          </div>

          <div>
            <label class="block font-bold text-stone-700 mb-1">Senha *</label>
            <input type="password" id="login-senha" required placeholder="••••••••" value="123456" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
          </div>

          <div id="erro-auth-login" class="hidden p-2 bg-red-100 text-red-700 rounded-lg font-medium"></div>

          <button type="submit" class="w-full py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl shadow-md">
            Autenticar Usuário
          </button>

          <button type="button" id="btn-continuar-visitante" class="w-full py-2 border border-stone-300 hover:bg-stone-100 text-stone-700 font-semibold rounded-xl ${state.canalAtual !== 'totem' ? 'hidden' : ''}">
            Continuar sem Cadastro (Exclusivo Totem Loja Física)
          </button>
        </form>

        <!-- Conteúdo Aba Cadastro (UC1 - Cadastrar Cliente) -->
        <form id="form-auth-cadastro" class="space-y-3 text-xs ${abaInicial === 'cadastro' ? '' : 'hidden'}">
          <div>
            <label class="block font-bold text-stone-700 mb-1">Nome Completo *</label>
            <input type="text" id="cad-nome" required placeholder="Digite seu nome completo" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block font-bold text-stone-700 mb-1">CPF *</label>
              <input type="text" id="cad-cpf" required placeholder="000.000.000-00" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
            <div>
              <label class="block font-bold text-stone-700 mb-1">Idade *</label>
              <input type="number" id="cad-idade" min="16" max="120" required placeholder="Ex: 28" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block font-bold text-stone-700 mb-1">Telefone 1 *</label>
              <input type="tel" id="cad-telefone1" required placeholder="(81) 99999-0000" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
            <div>
              <label class="block font-bold text-stone-700 mb-1">Telefone 2 (Opcional)</label>
              <input type="tel" id="cad-telefone2" placeholder="(81) 3333-0000" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block font-bold text-stone-700 mb-1">E-mail *</label>
              <input type="email" id="cad-email" required placeholder="nome@email.com" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
            <div>
              <label class="block font-bold text-stone-700 mb-1">Senha (mín. 6 dígitos) *</label>
              <input type="password" id="cad-senha" required minlength="6" placeholder="••••••" class="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-600 outline-none" />
            </div>
          </div>

          <!-- Consentimento Explícito LGPD no Cadastro -->
          <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-[11px] text-stone-700">
            <div class="font-bold text-amber-900">🛡️ Termo de Consentimento e Privacidade (LGPD)</div>
            <label class="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" id="cad-lgpd-obrigatorio" required class="mt-0.5 text-amber-600" />
              <span>Autorizo o tratamento dos meus dados cadastrais para criação de conta e execução de pedidos (Art. 7º, V da LGPD). *</span>
            </label>
            <label class="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" id="cad-lgpd-fidelidade" class="mt-0.5 text-amber-600" />
              <span><strong>Opcional:</strong> Desejo aderir ao <em>Raízes Clube</em>, autorizando o uso de frequência de consumo, idade e perfil para acúmulo de pontos e campanhas segmentadas (Art. 7º, I da LGPD).</span>
            </label>
          </div>

          <div id="erro-auth-cadastro" class="hidden p-2 bg-red-100 text-red-700 rounded-lg font-medium"></div>

          <button type="submit" class="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md">
            Concluir Cadastro de Cliente
          </button>
        </form>
      </div>
    </div>
  `;

  const fechar = () => { modal.innerHTML = ''; };
  document.getElementById('btn-fechar-modal-auth').addEventListener('click', fechar);

  document.getElementById('tab-auth-login').addEventListener('click', () => abrirModalAutenticacao('login', irParaCheckoutAposAuth));
  document.getElementById('tab-auth-cadastro').addEventListener('click', () => abrirModalAutenticacao('cadastro', irParaCheckoutAposAuth));

  const btnLogout = document.getElementById('btn-encerrar-sessao');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      state.usuarioAutenticado.logado = false;
      state.pontosFidelidadeUsuario = 0;
      state.recompensaSelecionada = null;
      recalcularDescontos();
      atualizarHeaderUsuario();
      renderizarRecompensasFidelidade();
      renderizarGavetaCarrinho();
      fechar();
      exibirNotificacaoToast('Sessão encerrada. Navegando como visitante.');
    });
  }

  const btnVisitante = document.getElementById('btn-continuar-visitante');
  if (btnVisitante) {
    btnVisitante.addEventListener('click', () => {
      state.usuarioAutenticado.logado = false;
      state.pontosFidelidadeUsuario = 0;
      atualizarHeaderUsuario();
      renderizarRecompensasFidelidade();
      fechar();
      if (irParaCheckoutAposAuth) {
        abrirModalCheckoutPagamento();
      } else {
        exibirNotificacaoToast('Modo rápido sem identificação ativado no Totem.');
      }
    });
  }

  // Submissão de Login
  document.getElementById('form-auth-login').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('login-identificador').value.trim();
    const senha = document.getElementById('login-senha').value.trim();
    const erroEl = document.getElementById('erro-auth-login');

    if (id.length < 4 || senha.length < 4) {
      erroEl.textContent = 'Erro de validação: informe um identificador válido e senha com ao menos 4 caracteres.';
      erroEl.classList.remove('hidden');
      return;
    }

    state.usuarioAutenticado = {
      logado: true,
      nome: id.includes('@') ? 'Maria Clara Alves' : `Cliente (${id})`,
      email: id.includes('@') ? id : 'cliente@raizes.com.br',
      cpf: '***.452.890-**',
      idade: 29,
      telefone: '(81) 99812-3456',
      nivel: 'Ouro (Frequência Alta)',
      anonimizado: false
    };
    state.pontosFidelidadeUsuario = 125;

    registrarAuditoria('Autenticação', `Login efetuado com sucesso (${state.usuarioAutenticado.email})`, 'Acesso');
    atualizarHeaderUsuario();
    renderizarRecompensasFidelidade();
    fechar();
    exibirNotificacaoToast(`Bem-vindo(a), ${state.usuarioAutenticado.nome}! (125 pts disponíveis)`);
    if (irParaCheckoutAposAuth) {
      abrirModalCheckoutPagamento();
    }
  });

  // Submissão de Cadastro (UC1)
  document.getElementById('form-auth-cadastro').addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('cad-nome').value.trim();
    const cpf = document.getElementById('cad-cpf').value.trim();
    const idade = parseInt(document.getElementById('cad-idade').value, 10);
    const tel1 = document.getElementById('cad-telefone1').value.trim();
    const email = document.getElementById('cad-email').value.trim();
    const aceitouClube = document.getElementById('cad-lgpd-fidelidade').checked;
    const erroEl = document.getElementById('erro-auth-cadastro');

    if (nome.length < 3 || cpf.length < 11) {
      erroEl.textContent = 'Por favor, preencha o Nome Completo e um CPF válido (11 dígitos).';
      erroEl.classList.remove('hidden');
      return;
    }

    const cpfMascarado = `***.${cpf.slice(3, 6) || '123'}.${cpf.slice(6, 9) || '456'}-**`;

    state.usuarioAutenticado = {
      logado: true,
      nome,
      email,
      cpf: cpfMascarado,
      idade: idade || 25,
      telefone: tel1,
      nivel: aceitouClube ? 'Membro Raízes Clube (Boas-vindas)' : 'Conta Padrão (Sem Fidelidade)',
      anonimizado: false
    };
    state.pontosFidelidadeUsuario = aceitouClube ? 50 : 0;

    state.lgpdConsentimento.fidelidade = aceitouClube;
    salvarConsentimentoLGPD({ fidelidade: aceitouClube });
    registrarAuditoria('Cadastro UC1', `Novo cliente cadastrado (ID interno gerado • Consentimento Clube: ${aceitouClube ? 'Sim' : 'Não'})`, 'Privacidade');

    atualizarHeaderUsuario();
    renderizarRecompensasFidelidade();
    fechar();
    exibirNotificacaoToast(`Cadastro realizado! ${aceitouClube ? 'Você ganhou 50 pts de boas-vindas!' : ''}`);
    if (irParaCheckoutAposAuth) {
      abrirModalCheckoutPagamento();
    }
  });
}

// ----------------------------------------------------
// 3. SELEÇÃO DE UNIDADE E CARDÁPIO DINÂMICO
// ----------------------------------------------------
function renderizarSeletorUnidades() {
  const select = document.getElementById('select-unidade');
  if (!select) return;

  select.innerHTML = UNIDADES.map(u => `
    <option value="${u.id}" ${u.id === state.unidadeSelecionada ? 'selected' : ''}>
      ${u.nome} ${u.tipoCozinha === 'reduzida' ? '(Cozinha Express)' : ''}
    </option>
  `).join('');

  select.addEventListener('change', (e) => {
    state.unidadeSelecionada = e.target.value;
    atualizarInfoUnidade();
    renderizarProdutos();
    renderizarPainelOperacaoLoja();
  });

  atualizarInfoUnidade();
}

function atualizarInfoUnidade() {
  const infoEl = document.getElementById('info-unidade-detalhe');
  const unidade = UNIDADES.find(u => u.id === state.unidadeSelecionada);
  if (!infoEl || !unidade) return;

  const badgeCozinha = unidade.tipoCozinha === 'reduzida' 
    ? '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800">⚠️ Cozinha Reduzida (Itens rápidos)</span>'
    : '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800">✅ Cozinha Completa</span>';

  const badgeSazonal = unidade.permiteSazonal
    ? '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-orange-100 text-orange-800">🌽 Festival Junino Ativo</span>'
    : '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-stone-100 text-stone-600">Sem itens sazonais</span>';

  infoEl.innerHTML = `
    <div class="text-xs text-stone-200 flex flex-wrap gap-2 items-center mt-1.5">
      <span>📍 ${unidade.endereco} (${unidade.cidade})</span>
      ${badgeCozinha}
      ${badgeSazonal}
    </div>
  `;
}

// ----------------------------------------------------
// 4. PROMOÇÕES E CAMPANHAS (RF OBRIGATÓRIO)
// ----------------------------------------------------
function renderizarCampanhas() {
  const containerTopo = document.getElementById('container-campanhas-topo');
  const containerDetalhe = document.getElementById('lista-campanhas-detalhe');

  if (containerTopo) {
    containerTopo.innerHTML = PROMOCOES_CAMPANHAS.map(camp => {
      const ativa = state.campanhaSelecionada?.id === camp.id;
      return `
        <div class="min-w-[235px] sm:min-w-[260px] bg-gradient-to-r ${camp.cor} text-white p-3 rounded-2xl shadow-sm flex flex-col justify-between border-2 ${ativa ? 'border-yellow-300 scale-[1.01]' : 'border-transparent'} transition cursor-pointer btn-ativar-campanha" data-id="${camp.id}">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="text-[10px] font-bold uppercase bg-black/25 px-2 py-0.5 rounded-full">${camp.tag}</span>
              <span class="text-lg">${camp.icone}</span>
            </div>
            <h3 class="font-extrabold text-xs sm:text-sm mt-1.5">${camp.titulo}</h3>
            <p class="text-[11px] text-white/90 mt-0.5 line-clamp-2">${camp.descricao}</p>
          </div>
          <div class="mt-2 pt-1.5 border-t border-white/20 flex items-center justify-between text-[11px] font-bold">
            <span>Economia: R$ ${camp.descontoReais.toFixed(2).replace('.', ',')}</span>
            <span class="bg-white text-stone-900 px-2 py-0.5 rounded-lg text-[10px]">${ativa ? '✓ Ativada' : 'Ativar'}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  if (containerDetalhe) {
    containerDetalhe.innerHTML = PROMOCOES_CAMPANHAS.map(camp => {
      const ativa = state.campanhaSelecionada?.id === camp.id;
      return `
        <div class="p-3 rounded-xl border ${ativa ? 'border-emerald-600 bg-emerald-50' : 'border-stone-200 bg-white'} flex items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">${camp.icone}</span>
            <div>
              <div class="font-bold text-stone-900">${camp.titulo} <span class="text-[10px] font-semibold text-amber-800">(${camp.tag})</span></div>
              <p class="text-[11px] text-stone-600">${camp.descricao}</p>
            </div>
          </div>
          <button class="btn-ativar-campanha shrink-0 px-3 py-1.5 rounded-lg font-bold text-[11px] ${ativa ? 'bg-red-100 text-red-700' : 'bg-emerald-700 text-white hover:bg-emerald-800'}" data-id="${camp.id}">
            ${ativa ? 'Remover' : `Ativar (-R$ ${camp.descontoReais})`}
          </button>
        </div>
      `;
    }).join('');
  }

  document.querySelectorAll('.btn-ativar-campanha').forEach(btn => {
    btn.addEventListener('click', () => {
      const camp = PROMOCOES_CAMPANHAS.find(c => c.id === btn.dataset.id);
      if (!camp) return;

      if (state.campanhaSelecionada?.id === camp.id) {
        state.campanhaSelecionada = null;
        recalcularDescontos();
        exibirNotificacaoToast('Campanha promocional removida.');
      } else {
        state.campanhaSelecionada = camp;
        state.recompensaSelecionada = null;
        recalcularDescontos();
        exibirNotificacaoToast(`Promoção ativada: ${camp.titulo} (-R$ ${camp.descontoReais.toFixed(2).replace('.', ',')})`);
      }
      renderizarCampanhas();
      renderizarRecompensasFidelidade();
      renderizarGavetaCarrinho();
    });
  });
}

function recalcularDescontos() {
  if (state.recompensaSelecionada) {
    state.descontoAplicado = state.recompensaSelecionada.descontoReais;
  } else if (state.campanhaSelecionada) {
    state.descontoAplicado = state.campanhaSelecionada.descontoReais;
  } else {
    state.descontoAplicado = 0;
  }
}

// ----------------------------------------------------
// 5. CATEGORIAS E RENDERIZAÇÃO DOS PRODUTOS
// ----------------------------------------------------
function renderizarCategorias() {
  const container = document.getElementById('container-categorias');
  if (!container) return;

  container.innerHTML = CATEGORIAS.map(cat => `
    <button 
      class="categoria-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap flex items-center gap-1.5 ${
        state.categoriaAtiva === cat.id 
          ? 'bg-amber-700 text-white shadow-md' 
          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
      }"
      data-categoria="${cat.id}">
      <span>${cat.icone}</span>
      <span>${cat.nome}</span>
    </button>
  `).join('');

  container.querySelectorAll('.categoria-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.categoriaAtiva = btn.dataset.categoria;
      renderizarCategorias();
      renderizarProdutos();
    });
  });
}

function renderizarProdutos() {
  const container = document.getElementById('grid-produtos');
  if (!container) return;

  const unidadeAtual = UNIDADES.find(u => u.id === state.unidadeSelecionada);

  const produtosFiltrados = PRODUTOS.filter(p => {
    const bateCategoria = state.categoriaAtiva === 'todos' || p.categoria === state.categoriaAtiva;
    const bateBusca = !state.termoBusca || 
      p.nome.toLowerCase().includes(state.termoBusca.toLowerCase()) || 
      p.descricao.toLowerCase().includes(state.termoBusca.toLowerCase());
    return bateCategoria && bateBusca;
  });

  if (produtosFiltrados.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-12 text-stone-500">
        <p class="text-4xl mb-2">🔍</p>
        <p class="font-medium">Nenhum prato encontrado para este filtro.</p>
        <button id="btn-limpar-busca" class="mt-3 text-xs text-amber-700 font-semibold underline">Ver todo o cardápio</button>
      </div>
    `;
    const btnLimpar = document.getElementById('btn-limpar-busca');
    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => {
        state.categoriaAtiva = 'todos';
        state.termoBusca = '';
        const searchInput = document.getElementById('input-busca');
        if (searchInput) searchInput.value = '';
        renderizarCategorias();
        renderizarProdutos();
      });
    }
    return;
  }

  const ehTotem = state.canalAtual === 'totem';
  const gridClasses = state.canalAtual === 'web' 
    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' 
    : ehTotem 
      ? 'grid grid-cols-1 md:grid-cols-2 gap-4' 
      : 'grid grid-cols-1 gap-3';

  container.className = gridClasses;

  container.innerHTML = produtosFiltrados.map(prod => {
    const indisponivelCozinha = unidadeAtual.tipoCozinha === 'reduzida' && prod.exigeCozinhaCompleta;
    const indisponivelSazonal = prod.sazonal && !unidadeAtual.permiteSazonal;
    const semEstoque = !prod.estoqueDisponivel;

    const bloqueado = indisponivelCozinha || indisponivelSazonal || semEstoque;
    let motivoBloqueio = '';
    if (semEstoque) motivoBloqueio = 'Esgotado no estoque local desta unidade';
    else if (indisponivelCozinha) motivoBloqueio = 'Indisponível nesta unidade (Cozinha Reduzida)';
    else if (indisponivelSazonal) motivoBloqueio = 'Item sazonal (exclusivo período/polo junino)';

    return `
      <div class="bg-white rounded-2xl p-4 border border-stone-200 shadow-sm hover:shadow-md transition flex flex-col justify-between ${bloqueado ? 'opacity-55 grayscale-[30%]' : ''}">
        <div>
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-3xl bg-amber-50 p-2 rounded-xl">${prod.icone}</span>
              <div>
                <h3 class="font-bold text-stone-900 text-sm sm:text-base leading-snug">${prod.nome}</h3>
                <span class="text-xs text-stone-500">⏱️ ${prod.tempoPreparo}</span>
              </div>
            </div>
            ${prod.destaque ? '<span class="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Mais Pedido</span>' : ''}
          </div>

          <p class="text-xs text-stone-600 mt-2 line-clamp-2 leading-relaxed">${prod.descricao}</p>

          ${bloqueado ? `
            <div class="mt-2.5 p-2 bg-stone-100 rounded-lg text-xs text-red-700 font-medium flex items-center gap-1.5">
              <span>⚠️</span>
              <span>${motivoBloqueio}</span>
            </div>
          ` : ''}
        </div>

        <div class="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
          <div>
            <div class="text-xs text-stone-500">Preço</div>
            <div class="text-base sm:text-lg font-extrabold text-amber-900">R$ ${prod.preco.toFixed(2).replace('.', ',')}</div>
            <div class="text-[10px] text-amber-700 font-semibold">+${prod.pontosFidelidade} pts no clube</div>
          </div>

          ${bloqueado ? `
            <button disabled class="px-4 py-2 bg-stone-200 text-stone-400 font-medium rounded-xl text-xs cursor-not-allowed">
              Indisponível
            </button>
          ` : `
            <button 
              class="btn-adicionar-carrinho px-4 py-2.5 bg-amber-700 hover:bg-amber-800 active:scale-95 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-sm ${ehTotem ? 'py-3.5 px-6 text-base font-extrabold min-h-[48px]' : ''}"
              data-id="${prod.id}">
              <span>+ Adicionar</span>
            </button>
          `}
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.btn-adicionar-carrinho').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      abrirModalPersonalizacao(id);
    });
  });
}

// ----------------------------------------------------
// 6. MODAL DE PERSONALIZAÇÃO E ADIÇÃO AO CARRINHO
// ----------------------------------------------------
function abrirModalPersonalizacao(produtoId) {
  const produto = PRODUTOS.find(p => p.id === produtoId);
  if (!produto) return;

  const modalContainer = document.getElementById('modal-produto-container');
  if (!modalContainer) return;

  modalContainer.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl transform transition-all">
        <div class="flex items-start justify-between border-b border-stone-200 pb-3">
          <div class="flex items-center gap-2">
            <span class="text-3xl">${produto.icone}</span>
            <div>
              <h3 class="font-bold text-stone-900 text-base">${produto.nome}</h3>
              <p class="text-xs text-amber-800 font-semibold">R$ ${produto.preco.toFixed(2).replace('.', ',')}</p>
            </div>
          </div>
          <button id="btn-fechar-modal-prod" class="text-stone-400 hover:text-stone-700 text-2xl font-bold">&times;</button>
        </div>

        <div class="py-4 space-y-3">
          <p class="text-xs text-stone-600">${produto.descricao}</p>

          <div>
            <label class="block text-xs font-semibold text-stone-800 mb-1">Observações ou preferências:</label>
            <input 
              type="text" 
              id="input-obs-item" 
              placeholder="Ex: pouco sal, manteiga à parte, bem tostadinho..." 
              class="w-full text-xs px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>

          <div class="flex items-center justify-between bg-stone-50 p-3 rounded-xl">
            <span class="text-xs font-medium text-stone-700">Quantidade:</span>
            <div class="flex items-center gap-3">
              <button id="btn-qtd-menos" class="w-8 h-8 rounded-full bg-stone-200 hover:bg-stone-300 font-bold text-stone-700 flex items-center justify-center">-</button>
              <span id="label-qtd" class="font-bold text-sm w-4 text-center">1</span>
              <button id="btn-qtd-mais" class="w-8 h-8 rounded-full bg-amber-700 hover:bg-amber-800 font-bold text-white flex items-center justify-center">+</button>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-stone-200 flex gap-2">
          <button id="btn-cancelar-modal" class="flex-1 py-2.5 border border-stone-300 hover:bg-stone-100 rounded-xl text-xs font-semibold text-stone-700">Cancelar</button>
          <button id="btn-confirmar-adicao" class="flex-1 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-md">Adicionar ao Pedido</button>
        </div>
      </div>
    </div>
  `;

  let qtd = 1;
  const labelQtd = document.getElementById('label-qtd');
  document.getElementById('btn-qtd-menos').addEventListener('click', () => {
    if (qtd > 1) {
      qtd--;
      labelQtd.textContent = qtd;
    }
  });
  document.getElementById('btn-qtd-mais').addEventListener('click', () => {
    qtd++;
    labelQtd.textContent = qtd;
  });

  const fechar = () => { modalContainer.innerHTML = ''; };
  document.getElementById('btn-fechar-modal-prod').addEventListener('click', fechar);
  document.getElementById('btn-cancelar-modal').addEventListener('click', fechar);

  document.getElementById('btn-confirmar-adicao').addEventListener('click', () => {
    const obs = document.getElementById('input-obs-item').value.trim();
    adicionarAoCarrinho(produto, qtd, obs);
    fechar();
    exibirNotificacaoToast(`Adicionado: ${qtd}x ${produto.nome}`);
  });
}

function adicionarAoCarrinho(produto, quantidade, observacoes) {
  const itemExistente = state.carrinho.find(i => i.produto.id === produto.id && i.observacoes === observacoes);
  if (itemExistente) {
    itemExistente.quantidade += quantidade;
  } else {
    state.carrinho.push({
      produto,
      quantidade,
      observacoes
    });
  }
  atualizarContadorCarrinho();
  renderizarGavetaCarrinho();
}

// ----------------------------------------------------
// 7. GESTÃO DO CARRINHO E CHECKOUT
// ----------------------------------------------------
function atualizarContadorCarrinho() {
  const totalItens = state.carrinho.reduce((acc, i) => acc + i.quantidade, 0);
  const badges = document.querySelectorAll('.badge-carrinho-qtd');
  badges.forEach(b => {
    b.textContent = totalItens;
    b.classList.toggle('hidden', totalItens === 0);
  });

  const btnCheckout = document.getElementById('btn-abrir-checkout-flutuante');
  if (btnCheckout) {
    btnCheckout.classList.toggle('hidden', totalItens === 0);
    const total = calcularTotal();
    const totalFormatado = `R$ ${total.toFixed(2).replace('.', ',')}`;
    const txtEl = document.getElementById('checkout-flutuante-valor');
    if (txtEl) txtEl.textContent = `${totalItens} ${totalItens === 1 ? 'item' : 'itens'} | ${totalFormatado}`;
  }
}

function calcularSubtotal() {
  return state.carrinho.reduce((acc, item) => acc + (item.produto.preco * item.quantidade), 0);
}

function calcularTotal() {
  const subtotal = calcularSubtotal();
  return Math.max(0, subtotal - state.descontoAplicado);
}

function renderizarGavetaCarrinho() {
  const container = document.getElementById('itens-carrinho-lista');
  const subtotalEl = document.getElementById('carrinho-subtotal');
  const descontoEl = document.getElementById('carrinho-desconto');
  const totalEl = document.getElementById('carrinho-total');

  if (!container) return;

  if (state.carrinho.length === 0) {
    container.innerHTML = `
      <div class="text-center py-10 text-stone-400">
        <p class="text-4xl mb-2">🛒</p>
        <p class="text-sm">Seu pedido está vazio.</p>
        <p class="text-xs text-stone-500 mt-1">Escolha deliciosos pratos nordestinos do cardápio!</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = 'R$ 0,00';
    if (descontoEl) descontoEl.textContent = '- R$ 0,00';
    if (totalEl) totalEl.textContent = 'R$ 0,00';
    return;
  }

  container.innerHTML = state.carrinho.map((item, idx) => `
    <div class="flex items-start justify-between gap-3 p-3 bg-white rounded-xl border border-stone-200">
      <div class="flex-1">
        <div class="flex items-center gap-1.5">
          <span class="font-bold text-xs text-stone-900">${item.produto.nome}</span>
        </div>
        ${item.observacoes ? `<p class="text-[11px] text-amber-800 italic mt-0.5">Obs: "${item.observacoes}"</p>` : ''}
        <div class="text-xs text-stone-500 mt-1">
          R$ ${item.produto.preco.toFixed(2).replace('.', ',')} un.
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center border border-stone-200 rounded-lg overflow-hidden">
          <button class="btn-diminuir-item px-2 py-0.5 bg-stone-100 hover:bg-stone-200 text-xs font-bold" data-index="${idx}">-</button>
          <span class="px-2 text-xs font-semibold">${item.quantidade}</span>
          <button class="btn-aumentar-item px-2 py-0.5 bg-stone-100 hover:bg-stone-200 text-xs font-bold" data-index="${idx}">+</button>
        </div>
        <div class="text-xs font-bold text-stone-800 min-w-[55px] text-right">
          R$ ${(item.produto.preco * item.quantidade).toFixed(2).replace('.', ',')}
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.btn-diminuir-item').forEach(b => {
    b.addEventListener('click', () => {
      const idx = parseInt(b.dataset.index, 10);
      if (state.carrinho[idx].quantidade > 1) {
        state.carrinho[idx].quantidade--;
      } else {
        state.carrinho.splice(idx, 1);
      }
      atualizarContadorCarrinho();
      renderizarGavetaCarrinho();
    });
  });

  container.querySelectorAll('.btn-aumentar-item').forEach(b => {
    b.addEventListener('click', () => {
      const idx = parseInt(b.dataset.index, 10);
      state.carrinho[idx].quantidade++;
      atualizarContadorCarrinho();
      renderizarGavetaCarrinho();
    });
  });

  const subtotal = calcularSubtotal();
  const total = calcularTotal();

  if (subtotalEl) subtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
  if (descontoEl) descontoEl.textContent = `- R$ ${state.descontoAplicado.toFixed(2).replace('.', ',')}`;
  if (totalEl) totalEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// ----------------------------------------------------
// 8. PROGRAMA DE FIDELIDADE ("RAÍZES CLUBE")
// ----------------------------------------------------
function renderizarRecompensasFidelidade() {
  const container = document.getElementById('lista-recompensas-fidelidade');
  const pontosEl = document.getElementById('saldo-pontos-fidelidade');
  if (pontosEl) pontosEl.textContent = `${state.pontosFidelidadeUsuario} pts`;

  if (!container) return;

  const avisoVisitante = !state.usuarioAutenticado.logado ? `
    <div class="p-3.5 rounded-xl border border-amber-300 bg-amber-50 text-xs space-y-2 mb-3">
      <div class="font-bold text-amber-950 flex items-center gap-1.5">
        <span>🔐</span> <span>Entre ou cadastre-se para acumular e resgatar pontos</span>
      </div>
      <p class="text-[11px] text-amber-900">
        Visitantes podem consultar os benefícios abaixo. Faça login (125 pts de demonstração) ou crie sua conta (50 pts de boas-vindas ao aceitar o Clube).
      </p>
      <div class="flex gap-2">
        <button id="btn-clube-entrar" class="px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg text-[11px]">Entrar</button>
        <button id="btn-clube-cadastrar" class="px-3 py-1.5 bg-white border border-amber-400 hover:bg-amber-100 text-amber-900 font-bold rounded-lg text-[11px]">Criar Conta</button>
      </div>
    </div>
  ` : '';

  container.innerHTML = avisoVisitante + RECOMPENSAS_FIDELIDADE.map(r => {
    const logado = state.usuarioAutenticado.logado;
    const podeResgatar = logado && state.pontosFidelidadeUsuario >= r.pontosNecessarios;
    const selecionado = logado && state.recompensaSelecionada?.id === r.id;

    return `
      <div class="p-2.5 rounded-xl border ${selecionado ? 'border-amber-600 bg-amber-50' : 'border-stone-200 bg-white'} ${!logado ? 'opacity-75' : ''} flex items-center justify-between text-xs">
        <div>
          <div class="font-bold text-stone-800">${r.titulo}</div>
          <div class="text-[11px] text-amber-800 font-semibold">${r.pontosNecessarios} pontos (-R$ ${r.descontoReais.toFixed(2).replace('.', ',')})</div>
        </div>

        ${!logado ? `
          <span class="text-[10px] text-stone-500 font-semibold bg-stone-100 px-2 py-1 rounded">Faça login para resgatar</span>
        ` : selecionado ? `
          <button class="btn-remover-cupom px-2.5 py-1 bg-red-100 text-red-700 font-bold rounded-lg text-[11px]">Remover</button>
        ` : podeResgatar ? `
          <button class="btn-aplicar-cupom px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-lg text-[11px]" data-id="${r.id}">Resgatar</button>
        ` : `
          <span class="text-[10px] text-stone-400 font-medium">Pontos insuficientes</span>
        `}
      </div>
    `;
  }).join('');

  const btnClubeEntrar = document.getElementById('btn-clube-entrar');
  const btnClubeCadastrar = document.getElementById('btn-clube-cadastrar');
  if (btnClubeEntrar) btnClubeEntrar.addEventListener('click', () => abrirModalAutenticacao('login'));
  if (btnClubeCadastrar) btnClubeCadastrar.addEventListener('click', () => abrirModalAutenticacao('cadastro'));

  container.querySelectorAll('.btn-aplicar-cupom').forEach(b => {
    b.addEventListener('click', () => {
      const rec = RECOMPENSAS_FIDELIDADE.find(r => r.id === b.dataset.id);
      if (rec) {
        state.recompensaSelecionada = rec;
        state.campanhaSelecionada = null;
        recalcularDescontos();
        renderizarCampanhas();
        renderizarRecompensasFidelidade();
        renderizarGavetaCarrinho();
        exibirNotificacaoToast(`Recompensa aplicada: ${rec.titulo}`);
      }
    });
  });

  const btnRemover = container.querySelector('.btn-remover-cupom');
  if (btnRemover) {
    btnRemover.addEventListener('click', () => {
      state.recompensaSelecionada = null;
      recalcularDescontos();
      renderizarRecompensasFidelidade();
      renderizarGavetaCarrinho();
      exibirNotificacaoToast('Recompensa removida.');
    });
  }
}

// ----------------------------------------------------
// 9. PAGAMENTO DESACOPLADO E GATEWAY EXTERNO
// ----------------------------------------------------
function abrirModalCheckoutPagamento() {
  if (state.carrinho.length === 0) {
    exibirNotificacaoToast('⚠️ Adicione ao menos um item ao pedido antes de prosseguir.');
    return;
  }

  if (!state.usuarioAutenticado.logado && state.canalAtual !== 'totem') {
    exibirNotificacaoToast('🔒 Autenticação obrigatória antes de prosseguir para o pagamento.');
    abrirModalAutenticacao('login', true);
    return;
  }

  const modal = document.getElementById('modal-checkout-pagamento');
  if (!modal) return;

  const total = calcularTotal();
  const subtotal = calcularSubtotal();
  const unidade = UNIDADES.find(u => u.id === state.unidadeSelecionada);

  modal.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <div>
            <h3 class="font-extrabold text-stone-900 text-lg">Finalizar Pedido e Pagamento</h3>
            <p class="text-xs text-stone-500">Unidade: ${unidade.nome}</p>
          </div>
          <button id="btn-fechar-checkout" class="text-stone-400 hover:text-stone-700 text-2xl font-bold">&times;</button>
        </div>

        <!-- Identificação do Cliente -->
        <div class="mt-3 p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs space-y-2">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-stone-500">Cliente:</span>
              <strong class="text-stone-800 ml-1">${state.usuarioAutenticado.logado ? state.usuarioAutenticado.nome : 'Totem (Compra Rápida)'}</strong>
            </div>
            <button id="btn-checkout-identificar" class="text-amber-700 font-bold underline text-[11px]">
              ${state.usuarioAutenticado.logado ? 'Trocar Conta' : 'Entrar no Clube'}
            </button>
          </div>
          ${!state.usuarioAutenticado.logado ? `
            <div>
              <input type="text" id="input-nome-totem" required placeholder="Informe seu nome para chamada no balcão *" class="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-600 outline-none bg-white" />
            </div>
          ` : ''}
        </div>

        <!-- Forma de entrega -->
        <div class="my-4">
          <label class="block text-xs font-bold text-stone-700 uppercase mb-2">1. Modalidade de Retirada</label>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <label id="label-retirada-pickup" class="flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer hover:bg-stone-50 border-amber-600 bg-amber-50 transition">
              <input type="radio" name="modalidade-retirada" value="pickup" checked class="text-amber-600" />
              <span class="font-medium">Retirada Rápida (Pick-up)</span>
            </label>
            <label id="label-retirada-mesa" class="flex items-center gap-2 p-2.5 border rounded-xl cursor-pointer hover:bg-stone-50 border-stone-200 transition">
              <input type="radio" name="modalidade-retirada" value="mesa" class="text-amber-600" />
              <span class="font-medium">Consumo no Salão</span>
            </label>
          </div>
        </div>

        <!-- Métodos de Pagamento (Gateway Desacoplado) -->
        <div class="my-4">
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-bold text-stone-700 uppercase">2. Serviço Externo de Pagamento</label>
            <span class="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-mono">Integração Desacoplada</span>
          </div>

          <div class="space-y-2 text-xs">
            <label id="label-metodo-pix" class="flex items-center justify-between p-3 border rounded-xl cursor-pointer hover:bg-stone-50 border-amber-600 bg-amber-50 transition">
              <div class="flex items-center gap-2">
                <input type="radio" name="metodo-pagamento" value="pix" checked class="text-amber-600" />
                <span class="font-bold text-stone-800">⚡ Pix Instantâneo (QR Code Externo)</span>
              </div>
              <span class="text-emerald-700 font-bold">Imediato</span>
            </label>

            <label id="label-metodo-cartao" class="flex items-center justify-between p-3 border rounded-xl cursor-pointer hover:bg-stone-50 border-stone-200 transition">
              <div class="flex items-center gap-2">
                <input type="radio" name="metodo-pagamento" value="cartao" class="text-amber-600" />
                <span class="font-bold text-stone-800">💳 Cartão de Crédito / Débito (Tokenizado)</span>
              </div>
              <span class="text-stone-400">Gateway Seguro</span>
            </label>
          </div>

          <div id="container-detalhe-pagamento" class="mt-3 p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs"></div>
        </div>

        <!-- Termo de Consentimento Rápido LGPD -->
        <div class="my-3 p-2.5 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-stone-600 flex items-start gap-2">
          <input type="checkbox" id="check-consentimento-pedido" checked class="mt-0.5 rounded text-amber-600" />
          <label for="check-consentimento-pedido">
            Autorizo o envio da solicitação ao serviço externo de pagamento e o processamento do pedido conforme a <strong>LGPD</strong>.
          </label>
        </div>

        <!-- Resumo Financeiro -->
        <div class="bg-stone-100 p-3 rounded-xl space-y-1 text-xs mb-4">
          <div class="flex justify-between text-stone-600">
            <span>Subtotal:</span>
            <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          ${state.descontoAplicado > 0 ? `
            <div class="flex justify-between text-emerald-700 font-semibold">
              <span>Desconto Aplicado:</span>
              <span>- R$ ${state.descontoAplicado.toFixed(2).replace('.', ',')}</span>
            </div>
          ` : ''}
          <div class="flex justify-between text-sm font-extrabold text-amber-900 pt-1 border-t border-stone-200">
            <span>Total a Pagar:</span>
            <span>R$ ${total.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        <!-- Simulador de Retorno do Serviço Externo -->
        <div class="p-2.5 mb-3 bg-stone-50 border border-dashed border-stone-300 rounded-xl text-center">
          <span class="text-[11px] font-bold text-stone-700 block mb-1">⚙️ Simulador de Retorno do Gateway Externo:</span>
          <div class="flex items-center justify-center gap-4 text-xs">
            <label class="flex items-center gap-1 cursor-pointer">
              <input type="radio" name="simulacao-resultado" value="sucesso" checked />
              <span class="text-emerald-700 font-semibold">Retorno Positivo (200 OK)</span>
            </label>
            <label class="flex items-center gap-1 cursor-pointer">
              <input type="radio" name="simulacao-resultado" value="erro" />
              <span class="text-red-700 font-semibold">Negativa / Timeout (402/504)</span>
            </label>
          </div>
        </div>

        <div class="flex gap-2">
          <button id="btn-cancelar-checkout-modal" class="flex-1 py-3 border border-stone-300 hover:bg-stone-100 rounded-xl text-xs font-bold text-stone-700">Voltar</button>
          <button id="btn-processar-pagamento-externo" class="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-md flex items-center justify-center gap-2">
            <span>🔒 Solicitar Pagamento</span>
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-fechar-checkout').addEventListener('click', () => { modal.innerHTML = ''; });
  document.getElementById('btn-cancelar-checkout-modal').addEventListener('click', () => { modal.innerHTML = ''; });
  document.getElementById('btn-checkout-identificar').addEventListener('click', () => {
    modal.innerHTML = '';
    abrirModalAutenticacao('login', true);
  });

  const renderizarDetalheMetodoPagamento = (metodo) => {
    const detalheEl = document.getElementById('container-detalhe-pagamento');
    const lblPix = document.getElementById('label-metodo-pix');
    const lblCartao = document.getElementById('label-metodo-cartao');
    if (!detalheEl) return;

    if (lblPix && lblCartao) {
      lblPix.classList.toggle('border-amber-600', metodo === 'pix');
      lblPix.classList.toggle('bg-amber-50', metodo === 'pix');
      lblPix.classList.toggle('border-stone-200', metodo !== 'pix');
      lblCartao.classList.toggle('border-amber-600', metodo === 'cartao');
      lblCartao.classList.toggle('bg-amber-50', metodo === 'cartao');
      lblCartao.classList.toggle('border-stone-200', metodo !== 'cartao');
    }

    if (metodo === 'pix') {
      const codigoPix = '00020126580014br.gov.bcb.pix0136raizesdonordeste@pagamentos.com52040000';
      detalheEl.innerHTML = `
        <div class="text-center py-1 space-y-2">
          <p class="font-semibold text-stone-700">Payload assíncrono do Provedor Pix Externo:</p>
          <div class="inline-block p-2 bg-white rounded-lg border border-stone-300 shadow-sm">
            <svg width="105" height="105" viewBox="0 0 24 24" class="mx-auto text-stone-800">
              <path fill="currentColor" d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 0h2v2h-2v-2zm-4 0h2v2h-2v-2zm0 4h2v2h-2v-2zm4 0h2v2h-2v-2zm-4-2h2v2h-2v-2zm2-2h2v2h-2v-2zm-6-2h2v2h-2v-2zm0 4h2v2h-2v-2zM4 6h4V4H4v2zm12 0h4V4h-4v2zM4 18h4v-2H4v2z"/>
            </svg>
          </div>
          <div class="flex items-center gap-1.5">
            <p class="font-mono text-[10px] text-stone-500 bg-stone-200/70 p-1.5 rounded truncate flex-1">${codigoPix}</p>
            <button type="button" id="btn-copiar-pix" class="px-2.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded text-[10px] shrink-0">Copiar Pix</button>
          </div>
        </div>
      `;
      const btnCopiarPix = document.getElementById('btn-copiar-pix');
      if (btnCopiarPix) {
        btnCopiarPix.addEventListener('click', () => {
          navigator.clipboard?.writeText(codigoPix).catch(() => {});
          exibirNotificacaoToast('📋 Código Pix Copia e Cola copiado!');
        });
      }
    } else {
      detalheEl.innerHTML = state.canalAtual === 'totem' ? `
        <div class="space-y-2 py-1">
          <div class="font-bold text-stone-800 flex items-center gap-1.5">
            <span>📟</span> <span>Pinpad Físico Integrado ao Totem</span>
          </div>
          <p class="text-[11px] text-stone-600">
            Ao clicar em "Solicitar Pagamento", insira ou aproxime o cartão na maquininha acoplada abaixo da tela.
          </p>
          <select id="select-modalidade-cartao" class="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium">
            <option value="debito">Débito à vista (Pinpad)</option>
            <option value="credito-1x">Crédito à vista (Pinpad)</option>
          </select>
        </div>
      ` : `
        <div class="space-y-2 py-1">
          <div class="font-bold text-stone-800 flex items-center gap-1.5">
            <span>🔐</span> <span>Redirecionamento Tokenizado para Gateway Externo</span>
          </div>
          <p class="text-[11px] text-stone-600">
            Nenhum número de cartão ou CVV é coletado ou armazenado pela Rede Raízes do Nordeste. A autorização ocorre exclusivamente em ambiente criptografado do provedor financeiro.
          </p>
          <div class="grid grid-cols-2 gap-2">
            <select id="select-bandeira-cartao" class="px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium">
              <option value="visa">Visa (Tokenizado)</option>
              <option value="mastercard">Mastercard (Tokenizado)</option>
              <option value="elo">Elo (Tokenizado)</option>
            </select>
            <select id="select-parcelas-cartao" class="px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-medium">
              <option value="1x">1x sem juros</option>
              <option value="2x">2x sem juros</option>
            </select>
          </div>
        </div>
      `;
    }
  };

  renderizarDetalheMetodoPagamento('pix');

  modal.querySelectorAll('input[name="metodo-pagamento"]').forEach(radio => {
    radio.addEventListener('change', (e) => renderizarDetalheMetodoPagamento(e.target.value));
  });

  modal.querySelectorAll('input[name="modalidade-retirada"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const val = e.target.value;
      const lblPickup = document.getElementById('label-retirada-pickup');
      const lblMesa = document.getElementById('label-retirada-mesa');
      if (lblPickup && lblMesa) {
        lblPickup.classList.toggle('border-amber-600', val === 'pickup');
        lblPickup.classList.toggle('bg-amber-50', val === 'pickup');
        lblPickup.classList.toggle('border-stone-200', val !== 'pickup');
        lblMesa.classList.toggle('border-amber-600', val === 'mesa');
        lblMesa.classList.toggle('bg-amber-50', val === 'mesa');
        lblMesa.classList.toggle('border-stone-200', val !== 'mesa');
      }
    });
  });

  document.getElementById('btn-processar-pagamento-externo').addEventListener('click', () => {
    if (!state.usuarioAutenticado.logado) {
      const nomeTotemEl = document.getElementById('input-nome-totem');
      const nomeTotem = nomeTotemEl ? nomeTotemEl.value.trim() : '';
      if (nomeTotem.length < 2) {
        exibirNotificacaoToast('⚠️ Informe seu nome para chamada no balcão antes de pagar.');
        if (nomeTotemEl) nomeTotemEl.focus();
        return;
      }
      state.nomeVisitanteTotem = nomeTotem;
    }

    const consentimento = document.getElementById('check-consentimento-pedido').checked;
    if (!consentimento) {
      exibirNotificacaoToast('⚠️ É necessário marcar o consentimento LGPD para prosseguir.');
      return;
    }

    const simularErro = document.querySelector('input[name="simulacao-resultado"]:checked')?.value === 'erro';
    executarFluxoPagamentoDesacoplado(simularErro);
  });
}

function executarFluxoPagamentoDesacoplado(deveFalhar = false) {
  const modal = document.getElementById('modal-checkout-pagamento');
  if (!modal) return;

  modal.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl animate-pulse">
        <div class="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <h4 class="font-bold text-stone-900 text-base">Aguardando Serviço Externo...</h4>
        <p class="text-xs text-stone-500">O sistema principal apenas solicita a transação e aguarda a confirmação ou negativa do gateway especializado.</p>
        <span class="inline-block text-[10px] font-mono bg-stone-100 text-stone-600 px-2 py-1 rounded">POST /api/v1/external-payment-gateway</span>
      </div>
    </div>
  `;

  setTimeout(() => {
    if (deveFalhar) {
      registrarAuditoria('Gateway Externo', 'Negativa de pagamento registrada (Código: 402_REFUSED)', 'Financeiro');
      modal.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-3 shadow-2xl">
            <div class="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-3xl mx-auto font-bold">✕</div>
            <h4 class="font-bold text-stone-900 text-base">Pagamento Não Autorizado</h4>
            <p class="text-xs text-stone-600">O serviço de pagamento externo retornou negativa na transação (Saldo insuficiente ou tempo excedido). Seu pedido foi preservado na sacola.</p>
            <div class="pt-3 flex gap-2">
              <button id="btn-tentar-novamente" class="w-full py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold">Escolher Outro Método / Tentar Novamente</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById('btn-tentar-novamente').addEventListener('click', () => {
        abrirModalCheckoutPagamento();
      });
    } else {
      const numeroPedido = `#RN-${Math.floor(1000 + Math.random() * 9000)}`;
      const senhaBalcao = `A-${Math.floor(10 + Math.random() * 90)}`;
      const totalPago = calcularTotal();
      const pontosGanhos = Math.floor(totalPago);

      state.pedidoAtual = {
        numero: numeroPedido,
        senha: senhaBalcao,
        cliente: state.usuarioAutenticado.logado ? state.usuarioAutenticado.nome : (state.nomeVisitanteTotem || 'Totem Balcão'),
        itens: [...state.carrinho],
        total: totalPago,
        status: 'recebido',
        tempoEstimado: '12 minutos',
        criadoEm: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        unidade: UNIDADES.find(u => u.id === state.unidadeSelecionada).nome
      };

      if (state.usuarioAutenticado.logado) {
        if (state.recompensaSelecionada) {
          state.pontosFidelidadeUsuario = Math.max(0, state.pontosFidelidadeUsuario - state.recompensaSelecionada.pontosNecessarios);
        }
        if (state.lgpdConsentimento.fidelidade) {
          state.pontosFidelidadeUsuario += pontosGanhos;
        }
      }

      const unObj = UNIDADES.find(u => u.id === state.unidadeSelecionada);
      if (unObj) unObj.vendasHoje += totalPago;

      registrarAuditoria('Gateway Externo', `Pagamento confirmado (${numeroPedido} - R$ ${totalPago.toFixed(2)})`, 'Financeiro');

      state.carrinho = [];
      state.recompensaSelecionada = null;
      state.campanhaSelecionada = null;
      state.descontoAplicado = 0;
      atualizarContadorCarrinho();
      renderizarGavetaCarrinho();
      renderizarRecompensasFidelidade();
      renderizarCampanhas();

      exibirTelaSucessoPedido(state.pedidoAtual);
      iniciarSimuladorProgressoCozinha();
    }
  }, 1400);
}

function exibirTelaSucessoPedido(pedido) {
  const modal = document.getElementById('modal-checkout-pagamento');
  if (!modal) return;

  modal.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-3xl mx-auto font-bold animate-bounce">✓</div>
        
        <div>
          <h3 class="font-extrabold text-stone-900 text-lg">Pagamento Confirmado!</h3>
          <p class="text-xs text-stone-500">Retorno positivo recebido do serviço externo. Pedido enviado para a cozinha.</p>
        </div>

        <div class="bg-amber-50 border border-amber-300 rounded-xl p-3">
          <div class="text-xs text-amber-800 font-semibold uppercase tracking-wider">Senha de Retirada (Pick-up)</div>
          <div class="text-3xl font-black text-amber-900 tracking-wider">${pedido.senha}</div>
          <div class="text-[11px] text-stone-600 mt-1">Pedido <strong>${pedido.numero}</strong> • Previsão: <strong>${pedido.tempoEstimado}</strong></div>
        </div>

        <div class="pt-2">
          <button id="btn-ir-para-rastreio" class="w-full py-3 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md">
            Acompanhar Status do Pedido ➔
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-ir-para-rastreio').addEventListener('click', () => {
    modal.innerHTML = '';
    alternarAbaPrincipal('status');
    renderizarPainelStatusPedido();
  });
}

// ----------------------------------------------------
// 10. ACOMPANHAMENTO DE STATUS DO PEDIDO
// ----------------------------------------------------
function iniciarSimuladorProgressoCozinha() {
  if (state.statusTimer) clearInterval(state.statusTimer);

  let etapa = 1;
  state.statusTimer = setInterval(() => {
    if (!state.pedidoAtual) return;

    if (etapa === 1) {
      state.pedidoAtual.status = 'em_preparo';
      renderizarPainelStatusPedido();
      renderizarPainelOperacaoLoja();
      exibirNotificacaoToast('👨‍🍳 Cozinha: Seu pedido entrou em preparo!');
      etapa++;
    } else if (etapa === 2) {
      state.pedidoAtual.status = 'pronto';
      renderizarPainelStatusPedido();
      renderizarPainelOperacaoLoja();
      exibirNotificacaoToast(`🔔 Balcão: Senha ${state.pedidoAtual.senha} pronta para retirada!`);
      etapa++;
    } else if (etapa === 3) {
      state.pedidoAtual.status = 'entregue';
      renderizarPainelStatusPedido();
      renderizarPainelOperacaoLoja();
      clearInterval(state.statusTimer);
    }
  }, 10000);
}

function renderizarPainelStatusPedido() {
  const container = document.getElementById('secao-status-pedido');
  if (!container) return;

  if (!state.pedidoAtual) {
    container.innerHTML = `
      <div class="text-center py-16 text-stone-500 bg-white rounded-2xl border border-stone-200 p-6">
        <p class="text-5xl mb-3">📋</p>
        <h4 class="font-bold text-stone-800 text-base">Nenhum pedido em andamento</h4>
        <p class="text-xs text-stone-500 mt-1 max-w-sm mx-auto">Realize um pedido no Cardápio para acompanhar em tempo real o progresso desde a confirmação do pagamento até a retirada no balcão.</p>
        <button id="btn-status-ir-cardapio" class="mt-4 px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xl text-xs">Ir para o Cardápio</button>
      </div>
    `;
    const btn = document.getElementById('btn-status-ir-cardapio');
    if (btn) btn.addEventListener('click', () => alternarAbaPrincipal('cardapio'));
    return;
  }

  const p = state.pedidoAtual;
  const statusIndex = {
    'recebido': 1,
    'em_preparo': 2,
    'pronto': 3,
    'entregue': 4
  }[p.status] || 1;

  container.innerHTML = `
    <div class="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-sm space-y-6">
      <div class="flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <span class="text-xs font-bold text-amber-800 uppercase tracking-wider">Rastreamento em Tempo Real</span>
          <h3 class="text-xl font-black text-stone-900">Pedido ${p.numero}</h3>
          <p class="text-xs text-stone-500">${p.unidade} • Cliente: ${p.cliente}</p>
        </div>
        <div class="text-right">
          <div class="text-[10px] text-stone-500 uppercase font-semibold">Senha de Retirada</div>
          <div class="text-2xl font-black text-amber-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">${p.senha}</div>
        </div>
      </div>

      <div class="py-2">
        <div class="grid grid-cols-4 gap-2 text-center">
          <div class="flex flex-col items-center">
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${statusIndex >= 1 ? 'bg-amber-700 text-white' : 'bg-stone-200 text-stone-500'}">
              ${statusIndex > 1 ? '✓' : '1'}
            </div>
            <span class="text-[11px] font-semibold mt-1.5 ${statusIndex >= 1 ? 'text-stone-900' : 'text-stone-400'}">Recebido</span>
          </div>

          <div class="flex flex-col items-center">
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${statusIndex >= 2 ? 'bg-amber-700 text-white' : 'bg-stone-200 text-stone-500'}">
              ${statusIndex > 2 ? '✓' : '2'}
            </div>
            <span class="text-[11px] font-semibold mt-1.5 ${statusIndex >= 2 ? 'text-stone-900' : 'text-stone-400'}">Na Cozinha</span>
          </div>

          <div class="flex flex-col items-center">
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${statusIndex >= 3 ? 'bg-amber-700 text-white' : 'bg-stone-200 text-stone-500'}">
              ${statusIndex > 3 ? '✓' : '3'}
            </div>
            <span class="text-[11px] font-semibold mt-1.5 ${statusIndex >= 3 ? 'text-stone-900' : 'text-stone-400'}">Pronto!</span>
          </div>

          <div class="flex flex-col items-center">
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${statusIndex >= 4 ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-500'}">
              ${statusIndex === 4 ? '✓' : '4'}
            </div>
            <span class="text-[11px] font-semibold mt-1.5 ${statusIndex >= 4 ? 'text-emerald-700 font-bold' : 'text-stone-400'}">Retirado</span>
          </div>
        </div>

        <div class="w-full bg-stone-100 h-2 rounded-full mt-3 overflow-hidden">
          <div class="bg-amber-700 h-full transition-all duration-700" style="width: ${statusIndex === 1 ? '25%' : statusIndex === 2 ? '50%' : statusIndex === 3 ? '75%' : '100%'}"></div>
        </div>
      </div>

      <div class="bg-stone-50 rounded-xl p-4 border border-stone-200">
        <h4 class="text-xs font-bold text-stone-700 uppercase mb-2">Resumo dos Itens:</h4>
        <ul class="text-xs space-y-1.5 text-stone-600">
          ${p.itens.map(i => `
            <li class="flex justify-between">
              <span><strong>${i.quantidade}x</strong> ${i.produto.nome} ${i.observacoes ? `<span class="italic text-stone-400">(${i.observacoes})</span>` : ''}</span>
              <span class="font-mono">R$ ${(i.produto.preco * i.quantidade).toFixed(2).replace('.', ',')}</span>
            </li>
          `).join('')}
        </ul>
        <div class="flex justify-between font-bold text-sm text-stone-900 pt-2.5 mt-2.5 border-t border-stone-200">
          <span>Total Liquidado:</span>
          <span>R$ ${p.total.toFixed(2).replace('.', ',')}</span>
        </div>
      </div>

      <div class="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-center">
        <span class="text-[11px] font-bold text-amber-900 block mb-2">Simulação de Mudança de Estado (KDS Cozinha / Balcão):</span>
        <div class="flex flex-wrap gap-2 justify-center">
          <button class="btn-forcar-status px-2.5 py-1 text-xs font-semibold rounded bg-white border border-stone-300 hover:bg-stone-100" data-status="recebido">1. Recebido</button>
          <button class="btn-forcar-status px-2.5 py-1 text-xs font-semibold rounded bg-white border border-stone-300 hover:bg-stone-100" data-status="em_preparo">2. Na Cozinha</button>
          <button class="btn-forcar-status px-2.5 py-1 text-xs font-semibold rounded bg-white border border-stone-300 hover:bg-stone-100" data-status="pronto">3. Pronto p/ Retirada</button>
          <button class="btn-forcar-status px-2.5 py-1 text-xs font-semibold rounded bg-white border border-stone-300 hover:bg-stone-100" data-status="entregue">4. Retirado</button>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-forcar-status').forEach(btn => {
    btn.addEventListener('click', () => {
      state.pedidoAtual.status = btn.dataset.status;
      renderizarPainelStatusPedido();
      renderizarPainelOperacaoLoja();
    });
  });
}

// ----------------------------------------------------
// 11. PAINEL DE OPERAÇÃO INTERNA (COZINHA, ATENDENTE E GERENTE)
// ----------------------------------------------------
function renderizarPainelOperacaoLoja() {
  const container = document.getElementById('secao-operacao-loja');
  if (!container) return;

  const unidade = UNIDADES.find(u => u.id === state.unidadeSelecionada);
  const percentualMeta = Math.min(100, Math.round((unidade.vendasHoje / unidade.metaDiaria) * 100));

  container.innerHTML = `
    <!-- Cabeçalho Visão dos Atores Internos -->
    <div class="bg-stone-900 text-white p-4 rounded-2xl shadow-sm">
      <span class="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Módulo de Retaguarda da Franquia</span>
      <h3 class="text-base font-extrabold mt-0.5">Visão Operacional: Cozinha, Balcão e Gerência</h3>
      <p class="text-xs text-stone-300 mt-1">Unidade ativa: <strong>${unidade.nome}</strong> (${unidade.tipoCozinha === 'reduzida' ? 'Cozinha Reduzida' : 'Cozinha Completa'})</p>
    </div>

    <!-- 1. Ator: Cozinha & Atendente de Balcão (KDS) -->
    <div class="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-extrabold uppercase text-stone-800 flex items-center gap-1.5">
          <span>👨‍🍳</span> <span>Fila KDS da Cozinha & Expedição no Balcão</span>
        </h4>
        <span class="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">Atores: Cozinha / Atendente</span>
      </div>

      ${state.pedidoAtual ? `
        <div class="p-3 bg-amber-50 border border-amber-300 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <div class="font-black text-stone-900">${state.pedidoAtual.numero} • Senha: <span class="text-amber-800">${state.pedidoAtual.senha}</span></div>
            <div class="text-stone-600 text-[11px]">Status atual: <strong class="uppercase">${state.pedidoAtual.status}</strong></div>
          </div>
          <div class="flex gap-1.5">
            <button id="btn-kds-preparo" class="px-2.5 py-1.5 bg-amber-700 text-white font-bold rounded-lg text-[11px]">Iniciar Preparo</button>
            <button id="btn-kds-pronto" class="px-2.5 py-1.5 bg-emerald-700 text-white font-bold rounded-lg text-[11px]">Marcar Pronto</button>
            <button id="btn-kds-entregue" class="px-2.5 py-1.5 bg-stone-800 text-white font-bold rounded-lg text-[11px]">Entregar no Balcão</button>
          </div>
        </div>
      ` : `
        <p class="text-xs text-stone-500 italic py-2">Nenhum pedido pendente na fila da cozinha neste instante.</p>
      `}
    </div>

    <!-- 2. Ator: Gerente / Matriz (Metas, Indicadores e Controle de Estoque Local) -->
    <div class="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
      <div class="flex items-center justify-between">
        <h4 class="text-xs font-extrabold uppercase text-stone-800 flex items-center gap-1.5">
          <span>👔</span> <span>Indicadores da Unidade & Estoque Local</span>
        </h4>
        <span class="text-[10px] bg-blue-100 text-blue-900 font-bold px-2 py-0.5 rounded">Ator: Gerente / Administrador</span>
      </div>

      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <div class="p-3 bg-stone-50 rounded-xl border border-stone-200">
          <span class="text-stone-500 block text-[11px]">Vendas Consolidadas Hoje</span>
          <strong class="text-base font-black text-emerald-800">R$ ${unidade.vendasHoje.toFixed(2).replace('.', ',')}</strong>
          <span class="block text-[10px] text-stone-500 mt-0.5">Meta Diária: R$ ${unidade.metaDiaria.toFixed(2).replace('.', ',')} (${percentualMeta}%)</span>
        </div>
        <div class="p-3 bg-stone-50 rounded-xl border border-stone-200">
          <span class="text-stone-500 block text-[11px]">Padrão da Franqueadora</span>
          <strong class="text-sm font-bold text-stone-900">${unidade.permiteSazonal ? 'Sazonal Junino Ativo' : 'Cardápio Padrão'}</strong>
          <span class="block text-[10px] text-emerald-700 font-semibold mt-0.5">● Sincronizado com a Matriz</span>
        </div>
      </div>

      <div>
        <span class="text-[11px] font-bold text-stone-700 block mb-1.5">Controle Rápido de Estoque Local (Ativar/Pausar insumo no Cardápio):</span>
        <div class="space-y-1.5 max-h-44 overflow-y-auto pr-1">
          ${PRODUTOS.slice(0, 5).map(prod => `
            <div class="flex items-center justify-between p-2 bg-stone-50 rounded-lg border border-stone-200 text-xs">
              <span class="font-medium text-stone-800 truncate">${prod.icone} ${prod.nome}</span>
              <button class="btn-toggle-estoque px-2.5 py-1 rounded font-bold text-[10px] ${prod.estoqueDisponivel ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}" data-id="${prod.id}">
                ${prod.estoqueDisponivel ? 'Em Estoque (Ativo)' : 'Pausado (Sem Estoque)'}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- 3. Rastreabilidade e Auditoria de Operações Sensíveis (Estudo de Caso) -->
    <div class="bg-white p-4 rounded-2xl border border-stone-200 space-y-2">
      <h4 class="text-xs font-extrabold uppercase text-stone-800 flex items-center gap-1.5">
        <span>🛡️</span> <span>Log de Auditoria (Operações Sensíveis e LGPD)</span>
      </h4>
      <div class="space-y-1.5 text-[11px]">
        ${state.logsAuditoria.slice(0, 5).map(log => `
          <div class="p-2 bg-stone-50 rounded-lg border border-stone-200 flex items-center justify-between gap-2">
            <div>
              <span class="font-mono text-stone-400">[${log.horario}]</span>
              <strong class="text-stone-800 ml-1">${log.ator}:</strong>
              <span class="text-stone-600 ml-1">${log.acao}</span>
            </div>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-700 font-semibold">${log.tipo}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  const btnPrep = document.getElementById('btn-kds-preparo');
  const btnPronto = document.getElementById('btn-kds-pronto');
  const btnEntregue = document.getElementById('btn-kds-entregue');

  if (btnPrep) btnPrep.addEventListener('click', () => {
    state.pedidoAtual.status = 'em_preparo';
    registrarAuditoria('Cozinha KDS', `Pedido ${state.pedidoAtual.numero} movido para Em Preparo`, 'Operacional');
    renderizarPainelOperacaoLoja();
    exibirNotificacaoToast('Status atualizado pela Cozinha: Em Preparo');
  });
  if (btnPronto) btnPronto.addEventListener('click', () => {
    state.pedidoAtual.status = 'pronto';
    registrarAuditoria('Cozinha KDS', `Pedido ${state.pedidoAtual.numero} pronto para retirada`, 'Operacional');
    renderizarPainelOperacaoLoja();
    exibirNotificacaoToast('Status atualizado: Pronto no Balcão!');
  });
  if (btnEntregue) btnEntregue.addEventListener('click', () => {
    state.pedidoAtual.status = 'entregue';
    registrarAuditoria('Atendente Balcão', `Pedido ${state.pedidoAtual.numero} entregue ao cliente`, 'Operacional');
    renderizarPainelOperacaoLoja();
    exibirNotificacaoToast('Pedido finalizado e entregue!');
  });

  container.querySelectorAll('.btn-toggle-estoque').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id, 10);
      const prod = PRODUTOS.find(p => p.id === id);
      if (prod) {
        prod.estoqueDisponivel = !prod.estoqueDisponivel;
        registrarAuditoria('Gerente Loja', `Alteração de estoque do item "${prod.nome}" para ${prod.estoqueDisponivel ? 'Disponível' : 'Esgotado'}`, 'Sensível');
        renderizarPainelOperacaoLoja();
        renderizarProdutos();
        exibirNotificacaoToast(`Estoque atualizado: ${prod.nome}`);
      }
    });
  });
}

function registrarAuditoria(ator, acao, tipo) {
  const horario = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.logsAuditoria.unshift({ horario, ator, acao, tipo });
}

// ----------------------------------------------------
// 12. CONFORMIDADE COM LGPD, ANONIMIZAÇÃO E PRIVACIDADE
// ----------------------------------------------------
function carregarConsentimentoLGPD() {
  const salvo = localStorage.getItem('rn_lgpd_consent');
  if (salvo) {
    try {
      state.lgpdConsentimento = JSON.parse(salvo);
    } catch (e) {
      console.error(e);
    }
  }

  const banner = document.getElementById('banner-lgpd');
  if (banner) {
    banner.classList.toggle('hidden', state.lgpdConsentimento.definido === true);
  }
}

function salvarConsentimentoLGPD(novasOpcoes) {
  state.lgpdConsentimento = { ...state.lgpdConsentimento, ...novasOpcoes, definido: true };
  localStorage.setItem('rn_lgpd_consent', JSON.stringify(state.lgpdConsentimento));
  const banner = document.getElementById('banner-lgpd');
  if (banner) banner.classList.add('hidden');
  registrarAuditoria('Titular de Dados', `Preferências LGPD atualizadas (Fidelidade: ${state.lgpdConsentimento.fidelidade}, Marketing: ${state.lgpdConsentimento.marketing})`, 'Privacidade');
  exibirNotificacaoToast('Preferências de privacidade salvas com sucesso.');
}

function anonimizarDadosTitular() {
  state.usuarioAutenticado = {
    logado: false,
    nome: 'Titular Anonimizado (LGPD)',
    email: 'anonimo@privacidade.lgpd',
    cpf: '***.***.***-**',
    idade: null,
    telefone: '(**) *****-****',
    nivel: 'Dados Pessoais Eliminados/Anonimizados',
    anonimizado: true
  };
  state.pontosFidelidadeUsuario = 0;
  state.recompensaSelecionada = null;
  recalcularDescontos();
  state.lgpdConsentimento = { essenciais: true, fidelidade: false, marketing: false, definido: true };
  localStorage.removeItem('rn_lgpd_consent');
  registrarAuditoria('Sistema LGPD', 'Anonimização irreversível de dados pessoais executada a pedido do titular (Art. 18)', 'Privacidade');
  atualizarHeaderUsuario();
  renderizarRecompensasFidelidade();
  renderizarGavetaCarrinho();
  exibirNotificacaoToast('🔒 Seus dados pessoais foram anonimizados conforme a LGPD.');
}

function abrirModalPreferenciasLGPD() {
  const modal = document.getElementById('modal-lgpd-container');
  if (!modal) return;

  modal.innerHTML = `
    <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-stone-200 pb-3">
          <div class="flex items-center gap-2">
            <span class="text-2xl">🛡️</span>
            <h3 class="font-extrabold text-stone-900 text-base">Central de Privacidade e LGPD</h3>
          </div>
          <button id="btn-fechar-modal-lgpd" class="text-stone-400 hover:text-stone-700 text-2xl font-bold">&times;</button>
        </div>

        <div class="py-4 space-y-4 text-xs text-stone-600">
          <p>
            Em cumprimento à <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>, 
            a Rede Raízes do Nordeste adota o princípio de <em>Privacy by Design</em>: conhecer o cliente é importante, mas respeitar sua privacidade é obrigatório.
          </p>

          <div class="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start justify-between gap-3">
            <div>
              <div class="font-bold text-stone-800">1. Execução do Pedido e Faturamento (Obrigatório)</div>
              <p class="text-[11px] text-stone-500 mt-0.5">Identificação de chamada no balcão e envio do valor ao serviço externo de pagamento (Art. 7º, V).</p>
            </div>
            <input type="checkbox" checked disabled class="mt-1 cursor-not-allowed text-stone-400" />
          </div>

          <div class="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start justify-between gap-3">
            <div>
              <div class="font-bold text-stone-800">2. Programa de Fidelização e Perfil (Consentimento Explícito)</div>
              <p class="text-[11px] text-stone-500 mt-0.5">Acúmulo de pontos, descontos progressivos e análise de frequência/idade para benefícios no Raízes Clube (Art. 7º, I).</p>
            </div>
            <input type="checkbox" id="check-lgpd-fidelidade" ${state.lgpdConsentimento.fidelidade ? 'checked' : ''} class="mt-1 text-amber-600" />
          </div>

          <div class="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start justify-between gap-3">
            <div>
              <div class="font-bold text-stone-800">3. Campanhas Sazonais e Ofertas Regionais</div>
              <p class="text-[11px] text-stone-500 mt-0.5">Comunicações sobre festivais juninos e promoções da sua unidade favorita.</p>
            </div>
            <input type="checkbox" id="check-lgpd-marketing" ${state.lgpdConsentimento.marketing ? 'checked' : ''} class="mt-1 text-amber-600" />
          </div>

          <div class="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] text-blue-900">
            <strong>Direitos do Titular e Auditoria (Art. 18 LGPD):</strong> Todos os acessos são auditados. Você pode revogar o consentimento ou acionar a anonimização imediata dos seus dados. Encarregado (DPO): <em>dpo@raizesdonordeste.com.br</em>.
          </div>
        </div>

        <div class="pt-3 border-t border-stone-200 flex gap-2">
          <button id="btn-recusar-opcionais-lgpd" class="flex-1 py-2.5 border border-stone-300 hover:bg-stone-100 rounded-xl text-xs font-semibold text-stone-700">Apenas Essenciais</button>
          <button id="btn-salvar-preferencias-lgpd" class="flex-1 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-md">Salvar Preferências</button>
        </div>
      </div>
    </div>
  `;

  const fechar = () => { modal.innerHTML = ''; };
  document.getElementById('btn-fechar-modal-lgpd').addEventListener('click', fechar);

  document.getElementById('btn-salvar-preferencias-lgpd').addEventListener('click', () => {
    const fidelidade = document.getElementById('check-lgpd-fidelidade').checked;
    const marketing = document.getElementById('check-lgpd-marketing').checked;
    salvarConsentimentoLGPD({ fidelidade, marketing });
    fechar();
  });

  document.getElementById('btn-recusar-opcionais-lgpd').addEventListener('click', () => {
    salvarConsentimentoLGPD({ fidelidade: false, marketing: false });
    fechar();
  });
}

// ----------------------------------------------------
// 13. NAVEGAÇÃO ENTRE ABAS E EVENTOS GERAIS
// ----------------------------------------------------
function alternarAbaPrincipal(aba) {
  const secaoCardapio = document.getElementById('secao-cardapio');
  const secaoFidelidade = document.getElementById('secao-fidelidade');
  const secaoStatus = document.getElementById('secao-status-pedido');
  const secaoOperacao = document.getElementById('secao-operacao-loja');
  const navBotoes = document.querySelectorAll('.nav-aba-btn');

  navBotoes.forEach(b => {
    const ativo = b.dataset.aba === aba;
    b.classList.toggle('text-amber-800', ativo);
    b.classList.toggle('border-b-2', ativo);
    b.classList.toggle('border-amber-700', ativo);
    b.classList.toggle('text-stone-500', !ativo);
  });

  if (secaoCardapio) secaoCardapio.classList.toggle('hidden', aba !== 'cardapio');
  if (secaoFidelidade) secaoFidelidade.classList.toggle('hidden', aba !== 'fidelidade');
  if (secaoStatus) secaoStatus.classList.toggle('hidden', aba !== 'status');
  if (secaoOperacao) secaoOperacao.classList.toggle('hidden', aba !== 'operacao');

  if (aba === 'status') renderizarPainelStatusPedido();
  if (aba === 'operacao') renderizarPainelOperacaoLoja();
}

function configurarEventosGerais() {
  const inputBusca = document.getElementById('input-busca');
  if (inputBusca) {
    inputBusca.addEventListener('input', (e) => {
      state.termoBusca = e.target.value;
      renderizarProdutos();
    });
  }

  const navBotoes = document.querySelectorAll('.nav-aba-btn');
  navBotoes.forEach(b => {
    b.addEventListener('click', () => alternarAbaPrincipal(b.dataset.aba));
  });

  // Botões de Autenticação / Cadastro
  const btnAuthHeader = document.getElementById('btn-abrir-auth-header');
  const btnTrocarContaClube = document.getElementById('btn-trocar-conta-clube');
  if (btnAuthHeader) btnAuthHeader.addEventListener('click', () => abrirModalAutenticacao('login'));
  if (btnTrocarContaClube) btnTrocarContaClube.addEventListener('click', () => abrirModalAutenticacao('cadastro'));

  // Botão Anonimizar Dados LGPD
  const btnAnonimizar = document.getElementById('btn-anonimizar-dados');
  if (btnAnonimizar) {
    btnAnonimizar.addEventListener('click', anonimizarDadosTitular);
  }

  // Gaveta do Carrinho
  const gaveta = document.getElementById('gaveta-carrinho');
  const overlay = document.getElementById('overlay-gaveta-carrinho');
  const abrirGaveta = () => {
    if (gaveta) gaveta.classList.remove('translate-x-full');
    if (overlay) overlay.classList.remove('hidden');
    renderizarGavetaCarrinho();
  };
  const fecharGaveta = () => {
    if (gaveta) gaveta.classList.add('translate-x-full');
    if (overlay) overlay.classList.add('hidden');
  };

  const btnCarrinhoTop = document.getElementById('btn-abrir-carrinho-header');
  const btnCarrinhoFloat = document.getElementById('btn-abrir-checkout-flutuante');
  const btnFecharGaveta = document.getElementById('btn-fechar-gaveta-carrinho');

  if (btnCarrinhoTop) btnCarrinhoTop.addEventListener('click', abrirGaveta);
  if (btnCarrinhoFloat) btnCarrinhoFloat.addEventListener('click', abrirGaveta);
  if (btnFecharGaveta) btnFecharGaveta.addEventListener('click', fecharGaveta);
  if (overlay) overlay.addEventListener('click', fecharGaveta);

  const btnProsseguir = document.getElementById('btn-prosseguir-pagamento');
  if (btnProsseguir) {
    btnProsseguir.addEventListener('click', () => {
      if (state.carrinho.length === 0) {
        exibirNotificacaoToast('⚠️ Adicione ao menos um item ao pedido antes de prosseguir.');
        return;
      }
      fecharGaveta();
      // App e Web exigem autenticação antes do pagamento; Totem permite fluxo rápido ou login
      if (!state.usuarioAutenticado.logado && state.canalAtual !== 'totem') {
        exibirNotificacaoToast('🔒 Faça login ou cadastre-se para finalizar o pagamento.');
        abrirModalAutenticacao('login', true);
      } else {
        abrirModalCheckoutPagamento();
      }
    });
  }

  // LGPD Banner
  const btnAceitarTodosLGPD = document.getElementById('btn-lgpd-aceitar-todos');
  const btnPersonalizarLGPD = document.getElementById('btn-lgpd-personalizar');
  const btnAbrirCentralLGPD = document.getElementById('btn-abrir-central-lgpd');

  if (btnAceitarTodosLGPD) {
    btnAceitarTodosLGPD.addEventListener('click', () => {
      salvarConsentimentoLGPD({ fidelidade: true, marketing: true });
    });
  }
  if (btnPersonalizarLGPD) {
    btnPersonalizarLGPD.addEventListener('click', abrirModalPreferenciasLGPD);
  }
  if (btnAbrirCentralLGPD) {
    btnAbrirCentralLGPD.addEventListener('click', abrirModalPreferenciasLGPD);
  }
}

function exibirNotificacaoToast(mensagem) {
  const toast = document.getElementById('notificacao-toast');
  if (!toast) return;

  toast.textContent = mensagem;
  toast.classList.remove('translate-y-24', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');

  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-24', 'opacity-0');
  }, 3500);
}
