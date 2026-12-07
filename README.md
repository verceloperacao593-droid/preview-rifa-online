# NÚMERA — plataforma demonstrativa (totalmente funcional e fictícia)

Protótipo navegável em Next.js para apresentar a um cliente **como o sistema funciona**. Tudo é simulado:
os dados ficam no `localStorage` do navegador (não precisa de Supabase, banco ou backend) e **nenhum pagamento real existe**.

## Rodar
```bash
npm install
npm run dev   # http://localhost:3000
```
Deploy na Vercel funciona sem variáveis de ambiente.

## Roteiro de demonstração
**Área pública**
- `/` home com campanhas, filtros por categoria e progresso em tempo real
- `/campanha/[slug]` detalhes, abas **Escolher números**, **Prêmios** (fotos e descrição) e **Regulamento e autorização**
- Grade de números: disponível / selecionado / reservado (10 min) / vendido, escolha aleatória, total em tempo real
- Identificação do participante → reserva → `/pedido/[código]` com **checkout fictício** (PIX com QR ilustrativo ou cartão de teste)
- `/consultar` consulta por CPF, e-mail ou código do pedido (mostra números, status e se o pedido foi premiado)

**Administração** em `/admin` (login de demonstração, sem senha; escolha o perfil)
- Visão geral e relatórios (KPIs, receita por dia, ocupação, exportação CSV)
- Campanhas: criar, editar, publicar, pausar, excluir
- Participantes: busca, pedidos, cancelamento de participação
- Pagamentos: confirmar pagamento pendente, estornar
- Resultados e ganhadores: apuração aleatória ou por número informado, desfazer
- Equipe e permissões: perfis (Proprietário, Administrador, Editor, Leitor) e permissões individuais; registro de atividades

Dica: entre como **Pedro Ramos (Leitor)** para mostrar que o menu e as telas mudam conforme a permissão.
O botão "Restaurar dados demo" no menu do admin volta tudo ao estado inicial.

## Aviso
Isto é um protótipo. Em operação real, campanhas desse tipo exigem autorização/enquadramento legal, pagamentos por
provedor homologado, autenticação e permissões no servidor (Supabase RLS) e adequação à LGPD. O schema em
`supabase/migrations` é o ponto de partida para essa etapa.
