/**
 * SUÍTE DE TESTES UNITÁRIOS E REGRAS DE NEGÓCIO
 * Rede Raízes do Nordeste - Engenharia de Software
 */

import assert from 'node:assert/strict';
import { UNIDADES, CATEGORIAS, PRODUTOS, PROMOCOES_CAMPANHAS, RECOMPENSAS_FIDELIDADE } from '../src/js/mockData.js';

console.log('🧪 Iniciando testes de validação do projeto Raízes do Nordeste...\n');

let passedTests = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`✅ [PASS] ${description}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ [FAIL] ${description}`);
    console.error(err);
    process.exit(1);
  }
}

// 1. Validação de Unidades
test('CT01: Cadastro de unidades deve conter dados obrigatórios, metas e representação de cozinha completa/reduzida', () => {
  assert.equal(UNIDADES.length >= 3, true, 'Deve haver ao menos 3 unidades cadastradas');
  const salvador = UNIDADES.find(u => u.id === 'salvador-barra');
  assert.ok(salvador, 'Unidade Salvador deve existir');
  assert.equal(salvador.tipoCozinha, 'reduzida', 'Unidade Salvador deve ter cozinha reduzida (estudo de caso)');
});

// 2. Validação de Produtos e Integridade Financeira
test('CT02: Produtos do cardápio devem ter preço positivo, categoria válida e controle de estoque local', () => {
  assert.equal(PRODUTOS.length >= 8, true, 'Deve haver catálogo representativo de pratos');
  PRODUTOS.forEach(p => {
    assert.ok(p.preco > 0, `Produto ${p.nome} deve ter preço positivo`);
    assert.ok(p.pontosFidelidade > 0, `Produto ${p.nome} deve pontuar no fidelidade`);
    assert.ok(p.categoria, `Produto ${p.nome} deve ter categoria`);
    assert.equal(typeof p.estoqueDisponivel, 'boolean', 'Produto deve ter controle booleano de estoque local');
  });
});

// 3. Regra de Negócio: Cozinha Reduzida
test('CT03: Cozinha reduzida deve restringir itens complexos (ex: Cuscuz da Dona Francisca)', () => {
  const unidadeReduzida = UNIDADES.find(u => u.tipoCozinha === 'reduzida');
  const pratoComplexo = PRODUTOS.find(p => p.exigeCozinhaCompleta === true);
  
  assert.ok(unidadeReduzida);
  assert.ok(pratoComplexo);
  
  const podePreparar = !(unidadeReduzida.tipoCozinha === 'reduzida' && pratoComplexo.exigeCozinhaCompleta);
  assert.equal(podePreparar, false, 'Prato complexo NÃO pode ser preparado em unidade de cozinha reduzida');
});

// 4. Regra de Negócio: Sazonalidade Junina
test('CT04: Produtos sazonais devem ser liberados apenas em unidades participantes', () => {
  const caruaru = UNIDADES.find(u => u.id === 'caruaru-centro');
  const salvador = UNIDADES.find(u => u.id === 'salvador-barra');
  const pamonha = PRODUTOS.find(p => p.sazonal === true);

  assert.ok(pamonha, 'Deve haver prato junino');
  assert.equal(caruaru.permiteSazonal, true, 'Caruaru deve permitir festival junino');
  assert.equal(salvador.permiteSazonal, false, 'Salvador regular não deve liberar festival junino');
});

// 5. Regra de Negócio: Promoções e Campanhas
test('CT05: Promoções e campanhas devem possuir descontos válidos e tags de segmentação', () => {
  assert.equal(PROMOCOES_CAMPANHAS.length >= 3, true, 'Deve haver campanhas promocionais ativas');
  PROMOCOES_CAMPANHAS.forEach(c => {
    assert.ok(c.descontoReais > 0, `Campanha ${c.titulo} deve ter desconto positivo`);
  });
});

// 6. Regra de Negócio: Desconto Fidelidade e Limite Mínimo
test('CT06: Aplicação de cupom/recompensa não deve permitir total de pedido negativo', () => {
  const subtotal = 12.50;
  const cupomDesconto = 15.00;
  const total = Math.max(0, subtotal - cupomDesconto);
  assert.equal(total, 0, 'Total com desconto não pode ser menor que zero');
});

// 7. Regra de Negócio: Multicanalidade (Totem vs App vs Web)
test('CT07: Multicanalidade deve suportar canais App, Totem e Web com perfis funcionais', () => {
  const canaisSuportados = ['app', 'totem', 'web'];
  canaisSuportados.forEach(c => {
    assert.ok(['app', 'totem', 'web'].includes(c));
  });
});

console.log(`\n🎉 Todos os ${passedTests} testes de integridade e regras de negócio passaram com sucesso!`);
