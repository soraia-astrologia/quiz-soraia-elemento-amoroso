# Quiz "Qual é o seu Elemento Amoroso?" — Soraia | Astrologia do Amor

SPA em Vite + React + TypeScript + Tailwind CSS v4, com uma função serverless na Vercel (`/api/lead`) que grava os leads no Supabase.

```
api/lead.ts               POST cria / PATCH atualiza o lead (zod, rate limit, Supabase)
api/_lib/                 schema de validação e rate limit (+ testes)
supabase/schema.sql       tabela leads + RLS + view de atendimento
src/content/quiz.ts       TODO o texto do quiz (edite só aqui)
src/lib/scoring.ts        calculateElement() — função pura (+ testes)
src/lib/leadSync.ts       fila de envio com novas tentativas (sessionStorage)
src/lib/direct.ts         copiar mensagem + abrir ig.me
src/lib/shareImage.ts     imagem 1080x1920 para stories (Canvas)
src/lib/pixel.ts          Meta Pixel opcional, só após "Aceitar"
src/screens/              Abertura, Pergunta, Captura, Resultado, Nascimento, Obrigado
scripts/generate-images.mjs  gera public/og.png e public/apple-touch-icon.png
```

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # preencha se quiser gravar no Supabase
npm run dev                  # http://localhost:5173 (só o front)
npm test                     # testes (Vitest)
npm run build                # typecheck + build de produção
```

`npm run dev` não executa a função `/api/lead`. O quiz funciona normalmente: o envio falha em silêncio e fica tentando de novo em segundo plano. Para testar com a função e o Supabase de verdade:

```bash
npx vercel dev
```

## Criar a tabela no Supabase

1. Crie um projeto em supabase.com (região São Paulo, `sa-east-1`, se quiser os dados no Brasil).
2. **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**. O script pode rodar mais de uma vez sem erro.
3. Em **Project Settings → API**, copie a **Project URL** (`SUPABASE_URL`) e a chave **service_role** (`SUPABASE_SERVICE_ROLE_KEY`).

O RLS fica ligado e **sem políticas**: a chave pública (`anon`) não lê nem grava nada. Só a função `/api/lead`, com a service role, acessa a tabela.

Os leads aparecem em **Table Editor → leads**. A view `leads_atendimento` mostra uma versão enxuta para o atendimento no Direct.

## Variáveis de ambiente

| Variável | Onde | Obrigatória | Observação |
| --- | --- | --- | --- |
| `SUPABASE_URL` | servidor | sim | URL do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor | sim | **Nunca** use o prefixo `VITE_`: ela iria para o navegador |
| `VITE_INSTAGRAM_HANDLE` | navegador | não (padrão `soraia_tarot`) | Sem "@" |
| `VITE_META_PIXEL_ID` | navegador | não | Vazio = sem pixel e sem banner de cookies |
| `SITE_URL` | build | não | Domínio próprio para o `og:image`. Na Vercel, se ficar vazio, usa o domínio de produção |

## Deploy na Vercel

1. Suba esta pasta para um repositório no GitHub (ela é um projeto independente).
2. Na Vercel: **Add New → Project →** escolha o repositório. Se o projeto estiver numa subpasta do repositório, configure **Root Directory** = `quiz-elemento-amoroso`.
3. Framework: **Vite** (o `vercel.json` já define o build `npm run build` e a saída `dist`).
4. Em **Settings → Environment Variables**, cadastre as variáveis da tabela acima em *Production* e *Preview*.
5. Clique em **Deploy**. Depois de trocar variáveis `VITE_*`, faça um novo deploy (elas entram no build).
6. Opcional: em **Settings → Domains**, adicione o domínio próprio e informe-o em `SITE_URL`.

## Trocar textos

Todo o texto fica em `src/content/quiz.ts`: perguntas, opções, resultados, oferta, botões, avisos e o Aviso de Privacidade.

- Pode alterar qualquer `text`, `title` ou parágrafo à vontade.
- **Não altere** os campos `id`, `element` e `pain`: eles vão para o banco e definem a pontuação.
- Antes de publicar, preencha `LEGAL.companyName`, `LEGAL.cnpj` e `LEGAL.privacyEmail`.
- Se o texto do Aviso de Privacidade mudar, troque `LEGAL.privacyVersion`. A versão fica gravada em cada lead.
- Se mudar o título da abertura ou a marca, rode `node scripts/generate-images.mjs` para gerar de novo a imagem de Open Graph.

## Como funciona

- **Pontuação:** cada resposta soma pontos ao elemento (a P7 vale 2; a P8 não pontua e define `main_pain`). Em caso de empate, vence o elemento da P7, depois o da P1 e, por fim, a ordem Água > Fogo > Terra > Ar. Com as 8 respostas, o último critério nunca é usado, porque a P7 já desempata. Ele existe para respostas parciais e está coberto pelos testes.
- **O servidor recalcula** o elemento e os pontos a partir das respostas. O resultado enviado pelo navegador não é usado.
- **O lead nunca trava a pessoa:** o resultado aparece na hora e o envio vai para uma fila no `sessionStorage`, com novas tentativas (2 s, 5 s, 10 s, 30 s, 60 s…) e reenvio quando a conexão volta. O `id` é gerado no navegador, então reenviar não duplica a linha.
- **Direct:** copia `LEITURA ÁGUA — Camila`, mostra o aviso por 1,5 s e abre `ig.me/m/<handle>`. No navegador interno do Instagram, abre na mesma aba (o app entende o link). Fora dele, tenta uma nova aba e, se o pop-up for bloqueado, usa `window.location`. Se a cópia falhar, a mensagem aparece em destaque e o Direct só abre no toque do botão.
- **Rate limit:** 10 requisições por minuto por IP, em memória. É por instância da função; para um limite global, troque por Upstash Redis.

## Testar o fluxo completo no celular

1. Faça o deploy (um preview da Vercel serve) com as variáveis configuradas.
2. Mande o link para você mesma por Direct no Instagram e abra **pelo app** (assim ele abre no navegador interno). Teste também no Safari e no Chrome.
3. Use um link com rastreio, por exemplo `https://SEU-DOMINIO/?utm_source=instagram&utm_medium=reel&utm_campaign=lancamento&kw=AGUA`.
4. Responda as 8 perguntas. No meio, recarregue a página: o progresso continua de onde parou.
5. Na captura, envie vazio para ver as mensagens de erro, abra o Aviso de Privacidade e preencha tudo.
6. No resultado, toque em **COMPARTILHAR MEU RESULTADO**. No celular, abre a folha de compartilhamento com a imagem (escolha Instagram → Stories). No computador, o PNG é baixado.
7. Toque em **QUERO MINHA LEITURA RÁPIDA**. Deve aparecer "Mensagem copiada!" e, em seguida, abrir o Direct de @soraia_tarot. Cole a mensagem e confira o texto.
8. Volte ao quiz, toque em "Quero informar meus dados de nascimento agora", tente uma data de menor de 18 (deve bloquear) e depois uma válida.
9. No Supabase, confira a linha em `leads`: `element`, `scores`, `answers`, `main_pain`, `utm_*`, `kw`, `birth_*`, `clicked_direct_at` e `shared_result_at` preenchidos.

Atenção: se você testar a conta @soraia_tarot logada nela mesma, o ig.me abre a caixa de entrada, e não uma conversa. Teste com outra conta.
