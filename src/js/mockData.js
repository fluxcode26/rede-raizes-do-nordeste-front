/**
 * DADOS MOCKADOS (Mock Data) - REDE RAÍZES DO NORDESTE
 * Catálogo, Filiais, Promoções, Fidelidade e Indicadores Operacionais
 */

export const UNIDADES = [
  {
    id: "recife-matriz",
    nome: "Recife - Boa Viagem (Matriz)",
    cidade: "Recife - PE",
    endereco: "Av. Boa Viagem, 1200",
    tipoCozinha: "completa",
    status: "aberto",
    permiteSazonal: true,
    horario: "06:30 às 22:00",
    metaDiaria: 4500.00,
    vendasHoje: 3820.50
  },
  {
    id: "fortaleza-aldeota",
    nome: "Fortaleza - Aldeota",
    cidade: "Fortaleza - CE",
    endereco: "Av. Dom Luís, 550",
    tipoCozinha: "completa",
    status: "aberto",
    permiteSazonal: false,
    horario: "07:00 às 21:30",
    metaDiaria: 3800.00,
    vendasHoje: 2950.00
  },
  {
    id: "salvador-barra",
    nome: "Salvador - Barra Express",
    cidade: "Salvador - BA",
    endereco: "Shopping Barra, Piso L2",
    tipoCozinha: "reduzida", // Regra do estudo de caso: nem todas unidades têm cozinha completa
    status: "aberto",
    permiteSazonal: false,
    horario: "10:00 às 22:00",
    metaDiaria: 2500.00,
    vendasHoje: 2110.00
  },
  {
    id: "caruaru-centro",
    nome: "Caruaru - Capital do Forró",
    cidade: "Caruaru - PE",
    endereco: "Rua Quinze de Novembro, 140",
    tipoCozinha: "completa",
    status: "aberto",
    permiteSazonal: true, // Sazonalidade junina ativa
    horario: "06:00 às 23:00",
    metaDiaria: 4000.00,
    vendasHoje: 3640.00
  }
];

export const CATEGORIAS = [
  { id: "todos", nome: "Todos os Itens", icone: "🍽️" },
  { id: "cuscuz", nome: "Cuscuz Recheado", icone: "🥣" },
  { id: "tapiocas", nome: "Tapiocas Artesanais", icone: "🌮" },
  { id: "bolos", nome: "Bolos & Quitutes", icone: "🍰" },
  { id: "bebidas", nome: "Cafés & Sucos", icone: "☕" },
  { id: "junino", nome: "Especiais Juninos (Sazonais)", icone: "🌽" }
];

export const PRODUTOS = [
  {
    id: 1,
    nome: "Cuscuz da Dona Francisca (Carne de Sol e Nata)",
    descricao: "Flocão de milho cozido no vapor, recheado com generosa carne de sol desfiada na manteiga de garrafa e nata fresca.",
    preco: 22.90,
    categoria: "cuscuz",
    tempoPreparo: "10 min",
    exigeCozinhaCompleta: true,
    sazonal: false,
    pontosFidelidade: 23,
    icone: "🥣",
    destaque: true,
    estoqueDisponivel: true
  },
  {
    id: 2,
    nome: "Cuscuz com Queijo Coalho Dourado",
    descricao: "Cuscuz tradicional nordestino com fatias grossas de queijo coalho tostadas no maçarico e orégano.",
    preco: 16.50,
    categoria: "cuscuz",
    tempoPreparo: "8 min",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 17,
    icone: "🧀",
    destaque: false,
    estoqueDisponivel: true
  },
  {
    id: 3,
    nome: "Tapioca Sertaneja de Frango com Catupiry",
    descricao: "Massa de tapioca artesanal fina e crocante por fora, frango temperado no urucum e catupiry cremoso.",
    preco: 18.00,
    categoria: "tapiocas",
    tempoPreparo: "7 min",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 18,
    icone: "🌮",
    destaque: false,
    estoqueDisponivel: true
  },
  {
    id: 4,
    nome: "Tapioca Doce de Coco com Leite Condensado",
    descricao: "Massa de tapioca recheada com lascas de coco fresco ralado e bastante leite condensado.",
    preco: 15.00,
    categoria: "tapiocas",
    tempoPreparo: "5 min",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 15,
    icone: "🥥",
    destaque: true,
    estoqueDisponivel: true
  },
  {
    id: 5,
    nome: "Fatia de Bolo de Macaxeira Quentinho",
    descricao: "Receita secular de família de Dona Francisca. Bolo úmido e caramelizado feito com macaxeira pura e coco ralado.",
    preco: 12.50,
    categoria: "bolos",
    tempoPreparo: "Pronta-entrega",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 13,
    icone: "🍰",
    destaque: true,
    estoqueDisponivel: true
  },
  {
    id: 6,
    nome: "Bolo Souza Leão Tradicional Pernambucano",
    descricao: "Patrimônio cultural e imaterial de Pernambuco. Massa cremosa à base de mandioca, manteiga de garrafa e gemas.",
    preco: 14.00,
    categoria: "bolos",
    tempoPreparo: "Pronta-entrega",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 14,
    icone: "🍮",
    destaque: false,
    estoqueDisponivel: true
  },
  {
    id: 7,
    nome: "Café Coado na Hora com Manteiga de Garrafa",
    descricao: "Café arábica de torra média passado no coador de pano à moda antiga, acompanhado de gotinhas de manteiga de garrafa opcional.",
    preco: 6.50,
    categoria: "bebidas",
    tempoPreparo: "3 min",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 7,
    icone: "☕",
    destaque: false,
    estoqueDisponivel: true
  },
  {
    id: 8,
    nome: "Suco Natural de Graviola (500ml)",
    descricao: "Polpa 100% natural de graviola batida com água ou leite regional.",
    preco: 11.00,
    categoria: "bebidas",
    tempoPreparo: "4 min",
    exigeCozinhaCompleta: false,
    sazonal: false,
    pontosFidelidade: 11,
    icone: "🥤",
    destaque: false,
    estoqueDisponivel: true
  },
  {
    id: 9,
    nome: "Pamonha Doce na Palha com Canela",
    descricao: "Especial de São João: milho verde ralado fresco cozido na própria palha com toque de canela e açúcar mascavo.",
    preco: 14.90,
    categoria: "junino",
    tempoPreparo: "5 min",
    exigeCozinhaCompleta: true,
    sazonal: true,
    pontosFidelidade: 15,
    icone: "🌽",
    destaque: true,
    estoqueDisponivel: true
  },
  {
    id: 10,
    nome: "Canjica Nordestina de Milho Verde",
    descricao: "Tigela de canjica cremosa com leite de coco da praia e polvilhada com canela em pó.",
    preco: 13.90,
    categoria: "junino",
    tempoPreparo: "Pronta-entrega",
    exigeCozinhaCompleta: false,
    sazonal: true,
    pontosFidelidade: 14,
    icone: "🥣",
    destaque: false,
    estoqueDisponivel: true
  }
];

export const PROMOCOES_CAMPANHAS = [
  {
    id: "camp-cafe-manha",
    titulo: "Campanha Manhã Nordestina",
    descricao: "Combo Cuscuz Queijo Coalho + Café Coado com R$ 4,00 de desconto imediato.",
    tag: "Matinal • Todos os Canais",
    descontoReais: 4.00,
    icone: "☀️",
    cor: "from-amber-600 to-orange-600"
  },
  {
    id: "camp-sao-joao",
    titulo: "Festival Raízes de São João",
    descricao: "Na compra de qualquer item junino ou bolo regional, ganhe R$ 5,00 OFF no pedido.",
    tag: "Sazonal Junino",
    descontoReais: 5.00,
    icone: "🪗",
    cor: "from-orange-700 to-red-800"
  },
  {
    id: "camp-fidelidade-prog",
    titulo: "Desconto Progressivo Frequência",
    descricao: "Clientes cadastrados com 3+ pedidos no mês recebem R$ 8,00 OFF extra.",
    tag: "Segmentada • Perfil Frequente",
    descontoReais: 8.00,
    icone: "🔥",
    cor: "from-emerald-700 to-teal-800"
  }
];

export const RECOMPENSAS_FIDELIDADE = [
  { id: "cupom-cafe", titulo: "Café Coado Grátis", pontosNecessarios: 50, descontoReais: 6.50 },
  { id: "cupom-tapioca", titulo: "Tapioca Doce com 50% OFF", pontosNecessarios: 80, descontoReais: 7.50 },
  { id: "cupom-15off", titulo: "R$ 15 de Desconto no Pedido", pontosNecessarios: 120, descontoReais: 15.00 }
];
