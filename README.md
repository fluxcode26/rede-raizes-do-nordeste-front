# Rede Raízes do Nordeste - Sistema Front-End Omnichannel

Plataforma de interface do usuário desenvolvida para a expansão da **Rede Raízes do Nordeste**, uma rede de lanchonetes especializada em culinária tradicional nordestina (cuscuz recheados, tapiocas artesanais, bolo de macaxeira e cafés regionais).

---

## 🌟 Funcionalidades e Arquitetura

1. **Multicanalidade Integrada (App, Totem e Web):**
   - **📱 Modo App Mobile:** Layout compacto orientado a *Mobile-first*, otimizado para navegação com uma só mão.
   - **🖥️ Modo Totem de Autoatendimento:** Interface para quiosques *touchscreen* com botões ampliados (alvos táteis > 48px), alto contraste e navegação veloz sem atrito.
   - **💻 Modo Web Desktop:** Visualização em grade fluida para pedidos corporativos e antecipados.

2. **Cardápio Dinâmico por Filial (Regras Operacionais):**
   - **Recife Matriz (Cozinha Completa):** Catálogo total liberado, incluindo pratos de cozimento lento a vapor e festival junino.
   - **Salvador Barra Express (Cozinha Reduzida):** Bloqueio automático de itens que exigem estrutura pesada de cozinha (ex.: *Cuscuz da Dona Francisca*), com aviso visual de indisponibilidade na unidade.
   - **Caruaru (Festival Junino):** Liberação de delícias sazonais de São João (*Pamonha Doce na Palha* e *Canjica Nordestina*).
   - **Fortaleza (Cozinha Completa Regular):** Cardápio padrão.

3. **Programa de Fidelidade ("Raízes Clube"):**
   - Acúmulo de pontos (1 pt por R$ 1,00 gasto) e resgate de cupons de desconto aplicados em tempo real no carrinho.

4. **Pagamento Desacoplado & Gateway Externo:**
   - Pix com QR Code dinâmico ou Cartão.
   - Comunicação assíncrona com serviço financeiro externo e simulação de estados (aprovado ou recusado).

5. **Acompanhamento de Status em Tempo Real:**
   - Geração de Senha de Balcão e Número de Pedido.
   - Stepper visual: `Recebido` ➔ `Em Preparo` ➔ `Pronto` ➔ `Entregue` com timer automático e controle manual.

6. **Conformidade com a LGPD (Lei nº 13.709/2018):**
   - Banner de cookies e central de preferências com consentimento granular (Essenciais, Clube e Marketing) e canal com DPO.

---

## 🚀 Como Executar Localmente

```bash
# Iniciar o servidor local (Porta 3000)
npm start

# Executar a suíte de testes unitários
npm test
```
*(Ou execute o arquivo `iniciar.bat` no Windows para abrir automaticamente no navegador).*
