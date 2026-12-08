/**
 * TODO O TEXTO DO QUIZ FICA AQUI.
 *
 * Para trocar copy, edite só este arquivo. Os componentes leem tudo daqui.
 * Não mude os campos `id`, `element` ou `pain`: eles são gravados no banco
 * e usados na pontuação. Pode mudar à vontade `text`, `title` e os textos.
 */

export type Element = 'fogo' | 'terra' | 'ar' | 'agua';

export type PainCode =
  | 'padrao_repetido'
  | 'ansiedade_espera'
  | 'termino_recente'
  | 'relacao_indefinida'
  | 'dificuldade_entrega';

export interface ScoredOption {
  id: string;
  text: string;
  element: Element;
}

export interface PainOption {
  id: string;
  text: string;
  pain: PainCode;
}

export interface ScoredQuestion {
  id: string;
  kind: 'scored';
  title: string;
  /** Quantos pontos a resposta soma ao elemento escolhido. */
  weight: number;
  options: ScoredOption[];
}

export interface PainQuestion {
  id: string;
  kind: 'pain';
  title: string;
  options: PainOption[];
}

export type Question = ScoredQuestion | PainQuestion;

/* ------------------------------------------------------------------ */
/* Constantes legais (troque antes de publicar)                        */
/* ------------------------------------------------------------------ */

export const LEGAL = {
  companyName: '[RAZÃO SOCIAL DA CIRCULA MÍDIA]',
  cnpj: '[CNPJ]',
  privacyEmail: '[E-MAIL]',
  /** Mude a versão sempre que o texto do aviso mudar. Fica gravada em cada lead. */
  privacyVersion: '2026-12-v1',
} as const;

/* ------------------------------------------------------------------ */
/* Marca                                                               */
/* ------------------------------------------------------------------ */

export const BRAND = {
  name: 'SORAIA',
  tagline: 'ASTROLOGIA DO AMOR',
  fullName: 'Soraia | Astrologia do Amor',
} as const;

/* ------------------------------------------------------------------ */
/* Nomes dos elementos                                                 */
/* ------------------------------------------------------------------ */

export const ELEMENT_LABEL: Record<Element, string> = {
  fogo: 'Fogo',
  terra: 'Terra',
  ar: 'Ar',
  agua: 'Água',
};

/** Usado na mensagem copiada para o Direct (ex.: "LEITURA ÁGUA — Camila"). */
export const ELEMENT_UPPER: Record<Element, string> = {
  fogo: 'FOGO',
  terra: 'TERRA',
  ar: 'AR',
  agua: 'ÁGUA',
};

/* ------------------------------------------------------------------ */
/* Tela de abertura                                                    */
/* ------------------------------------------------------------------ */

export const INTRO = {
  badge: 'Elemento Amoroso',
  title: 'Qual é o seu Elemento Amoroso?',
  subtitle:
    'Fogo, Terra, Ar ou Água: descubra o jeito que você age no amor e o padrão que mais se repete nas suas relações. São 8 perguntas e leva cerca de 1 minuto.',
  cta: 'Começar o teste',
  footer: 'Teste de autoconhecimento e entretenimento. Para maiores de 18 anos.',
} as const;

/* ------------------------------------------------------------------ */
/* Perguntas                                                           */
/* ------------------------------------------------------------------ */

export const QUESTION_UI = {
  progress: (current: number, total: number) => `Pergunta ${current} de ${total}`,
  back: 'Voltar',
} as const;

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    kind: 'scored',
    weight: 1,
    title: 'Quando alguém te interessa de verdade, o que você faz primeiro?',
    options: [
      { id: 'q1_fogo', element: 'fogo', text: 'Demonstro logo. Se eu gosto, a pessoa fica sabendo.' },
      { id: 'q1_terra', element: 'terra', text: 'Observo com calma antes de dar qualquer passo.' },
      { id: 'q1_ar', element: 'ar', text: 'Puxo conversa e testo se a gente tem assunto.' },
      { id: 'q1_agua', element: 'agua', text: 'Fico imaginando a gente junto antes de acontecer qualquer coisa.' },
    ],
  },
  {
    id: 'q2',
    kind: 'scored',
    weight: 1,
    title: 'A pessoa visualizou e não respondeu há 3 horas. Você:',
    options: [
      { id: 'q2_fogo', element: 'fogo', text: 'Mando outra mensagem. Prefiro saber logo.' },
      { id: 'q2_terra', element: 'terra', text: 'Sigo minha rotina. Se quiser, responde.' },
      { id: 'q2_ar', element: 'ar', text: 'Penso em mil explicações lógicas para o silêncio.' },
      { id: 'q2_agua', element: 'agua', text: 'Releio a conversa procurando o que eu fiz de errado.' },
    ],
  },
  {
    id: 'q3',
    kind: 'scored',
    weight: 1,
    title: 'O que mais te faz perder o interesse em alguém?',
    options: [
      { id: 'q3_fogo', element: 'fogo', text: 'Falta de iniciativa e de paixão.' },
      { id: 'q3_terra', element: 'terra', text: 'Instabilidade: um dia tudo, outro dia nada.' },
      { id: 'q3_ar', element: 'ar', text: 'Conversa rasa e falta de troca de ideias.' },
      { id: 'q3_agua', element: 'agua', text: 'Frieza e falta de cuidado com o que eu sinto.' },
    ],
  },
  {
    id: 'q4',
    kind: 'scored',
    weight: 1,
    title: 'Numa briga, você costuma:',
    options: [
      { id: 'q4_fogo', element: 'fogo', text: 'Falar tudo na hora, às vezes mais alto do que queria.' },
      { id: 'q4_terra', element: 'terra', text: 'Ficar em silêncio até ter certeza do que pensa.' },
      { id: 'q4_ar', element: 'ar', text: 'Argumentar e querer entender cada detalhe.' },
      { id: 'q4_agua', element: 'agua', text: 'Engolir, me magoar e só falar muito depois.' },
    ],
  },
  {
    id: 'q5',
    kind: 'scored',
    weight: 1,
    title: 'Qual dessas frases você já disse mais de uma vez?',
    options: [
      { id: 'q5_fogo', element: 'fogo', text: '“Eu me jogo rápido demais.”' },
      { id: 'q5_terra', element: 'terra', text: '“Eu demoro para confiar.”' },
      { id: 'q5_ar', element: 'ar', text: '“Eu penso demais e sinto de menos.”' },
      { id: 'q5_agua', element: 'agua', text: '“Eu me entrego mais do que recebo.”' },
    ],
  },
  {
    id: 'q6',
    kind: 'scored',
    weight: 1,
    title: 'O seu encontro ideal é:',
    options: [
      { id: 'q6_fogo', element: 'fogo', text: 'Algo diferente e espontâneo, uma pequena aventura.' },
      { id: 'q6_terra', element: 'terra', text: 'Um jantar tranquilo, num lugar confortável.' },
      { id: 'q6_ar', element: 'ar', text: 'Uma conversa que vai até de madrugada sem a gente perceber.' },
      { id: 'q6_agua', element: 'agua', text: 'Um momento íntimo, só nós dois, sem pressa.' },
    ],
  },
  {
    id: 'q7',
    kind: 'scored',
    weight: 2,
    title: 'No fim de uma relação, o que mais pesa em você?',
    options: [
      { id: 'q7_fogo', element: 'fogo', text: 'A raiva de ter investido tanto. Depois eu viro a página rápido.' },
      { id: 'q7_terra', element: 'terra', text: 'O tempo que eu “perdi” e a rotina que acabou.' },
      { id: 'q7_ar', element: 'ar', text: 'Ficar tentando entender o que deu errado.' },
      { id: 'q7_agua', element: 'agua', text: 'A saudade e a sensação de que levaram um pedaço meu.' },
    ],
  },
  {
    id: 'q8',
    kind: 'pain',
    title: 'O que você mais quer entender agora?',
    options: [
      { id: 'q8_padrao_repetido', pain: 'padrao_repetido', text: 'Por que eu repito o mesmo tipo de relação' },
      { id: 'q8_ansiedade_espera', pain: 'ansiedade_espera', text: 'Como lidar com a ansiedade de esperar o outro' },
      { id: 'q8_termino_recente', pain: 'termino_recente', text: 'Como seguir depois de um término' },
      { id: 'q8_relacao_indefinida', pain: 'relacao_indefinida', text: 'O que fazer numa relação que não se define' },
      { id: 'q8_dificuldade_entrega', pain: 'dificuldade_entrega', text: 'Por que eu travo na hora de me entregar' },
    ],
  },
];

/** Perguntas usadas no desempate (não mude sem ajustar os testes). */
export const TIEBREAK_PRIMARY_QUESTION = 'q7';
export const TIEBREAK_SECONDARY_QUESTION = 'q1';
/** Ordem fixa do último desempate: o primeiro da lista vence. */
export const TIEBREAK_ORDER: Element[] = ['agua', 'fogo', 'terra', 'ar'];

/* ------------------------------------------------------------------ */
/* Captura                                                             */
/* ------------------------------------------------------------------ */

export const CAPTURE = {
  title: 'Seu resultado está pronto.',
  subtitle: 'Para onde a gente manda?',
  fields: {
    firstName: { label: 'Primeiro nome', placeholder: 'Como você quer ser chamada' },
    instagram: { label: '@ do Instagram', placeholder: 'seuperfil' },
    email: { label: 'E-mail', placeholder: 'voce@email.com' },
  },
  adult: 'Tenho 18 anos ou mais.',
  /** O texto entre colchetes vira o link que abre o aviso. */
  privacyBefore: 'Li o ',
  privacyLink: 'Aviso de Privacidade',
  privacyAfter: ' e autorizo o uso destes dados para receber meu resultado.',
  marketing: 'Quero receber conteúdos e novidades por e-mail.',
  cta: 'Ver meu Elemento Amoroso',
  sending: 'Preparando…',
  footnote:
    'Usamos seu nome, @ e e-mail para mostrar seu resultado e falar com você. Você pode pedir a exclusão dos seus dados quando quiser.',
  errors: {
    firstName: 'Digite seu primeiro nome.',
    instagram: 'Digite um @ válido (letras, números, ponto ou _, até 30 caracteres).',
    email: 'Digite um e-mail válido.',
    adult: 'O teste é só para maiores de 18 anos.',
    privacy: 'Para ver o resultado, você precisa aceitar o Aviso de Privacidade.',
  },
} as const;

/* ------------------------------------------------------------------ */
/* Resultados                                                          */
/* ------------------------------------------------------------------ */

export interface ElementResult {
  subtitle: string;
  howYouLove: string;
  pattern: string;
  trap: string;
  practice: string;
  bridge: string;
  /** Frase curta usada na imagem de compartilhar. */
  shareLine: string;
}

export const RESULT_UI = {
  badge: 'Seu Elemento Amoroso',
  sections: {
    howYouLove: 'Como você ama',
    pattern: 'O padrão que costuma se repetir',
    trap: 'A armadilha',
    practice: 'Prática para esta semana',
  },
  offer: {
    title: 'Leitura Rápida do Momento Amoroso',
    price: 'R$ 14,90',
    includes:
      'Como você ama (Vênus e Lua) · o padrão que se repete · o seu elemento no mapa real · o clima dos próximos 30 dias · 3 práticas para este mês.',
    format:
      '3 a 4 páginas feitas a partir da sua data, hora e cidade de nascimento, enviadas no seu Direct em até 24 horas.',
    disclaimer:
      'Leitura de autoconhecimento e entretenimento. Não faz previsões sobre outras pessoas. 7 dias para pedir reembolso.',
  },
  primaryCta: 'Quero minha leitura rápida',
  primaryHelp:
    'Você vai cair no Direct da Soraia. Cole a mensagem e envie: a gente te responde com os próximos passos.',
  birthLink: 'Quero informar meus dados de nascimento agora',
  shareCta: 'Compartilhar meu resultado',
  shareWorking: 'Gerando imagem…',
  copiedToast: 'Mensagem copiada! É só colar no Direct e enviar.',
  copyFailedTitle: 'Não consegui copiar sozinha. Envie esta mensagem no Direct:',
  openDirect: 'Abrir o Direct',
  restart: 'Refazer o teste',
} as const;

export const RESULTS: Record<Element, ElementResult> = {
  fogo: {
    subtitle: 'A que acende primeiro',
    howYouLove:
      'Você ama com o corpo inteiro e não sabe gostar pela metade. Quando se interessa, demonstra; quando algo te incomoda, fala. Essa coragem é rara, e muita gente se apaixona justamente pela sua presença.',
    pattern:
      'Você chega primeiro na relação e também se cansa primeiro dela. A empolgação do começo é tão forte que o ritmo mais lento de quem está do outro lado parece desinteresse. Às vezes você sai antes de ver se aquilo podia crescer.',
    trap:
      'Confundir intensidade com compatibilidade. Química alta e pressa costumam andar juntas, e é aí que você escolhe as pessoas menos disponíveis.',
    practice:
      'Antes de mandar a próxima mensagem impulsiva, espere 20 minutos e pergunte a si mesma: “o que eu quero que essa mensagem resolva?”.',
    bridge:
      'O teste mostrou como você age. O seu mapa astral mostra por quê: em que signo está sua Vênus, se sua Lua pede calma ou movimento e qual padrão o seu céu repete. A Leitura Rápida do Momento Amoroso cruza o seu resultado de Fogo com o seu mapa real.',
    shareLine: 'Chego primeiro na relação e também me canso primeiro dela.',
  },
  terra: {
    subtitle: 'A que constrói devagar',
    howYouLove:
      'Você ama com atitude. Cuida, aparece, cumpre o que promete. Para você, carinho é presença e constância, não discurso bonito. Quem está com você sabe que pode contar.',
    pattern:
      'Você demora para confiar e, quando confia, fica, às vezes tempo demais. Investe em pessoas pelo potencial e segura relações que já pararam de crescer, porque desistir parece desperdício.',
    trap:
      'Ser tão “segura” por fora que ninguém percebe quando você precisa de cuidado. Você acaba sendo a base de todo mundo e o colo de ninguém.',
    practice:
      'Peça uma coisa pequena e concreta a alguém próximo (uma ligação, um favor). Observe o desconforto de receber.',
    bridge:
      'O teste mostrou como você age. O seu mapa astral mostra por quê: onde está sua Vênus, o que sua Lua precisa para se sentir segura e qual lição de Saturno aparece nas suas relações. A Leitura Rápida do Momento Amoroso cruza o seu resultado de Terra com o seu mapa real.',
    shareLine: 'Demoro para confiar e, quando confio, fico.',
  },
  ar: {
    subtitle: 'A que precisa entender',
    howYouLove:
      'Você se apaixona primeiro pela conversa. Precisa de troca, humor, ideias e espaço para ser você mesma. Uma relação boa, para você, é aquela em que dá vontade de contar tudo.',
    pattern:
      'Você analisa o que sente antes de se permitir sentir. Quando a relação fica mais emocional, você racionaliza, se distancia ou procura um defeito. Do outro lado, a pessoa sente que você “está, mas não está”.',
    trap:
      'Achar que entender a relação é o mesmo que vivê-la. Você pode passar meses decifrando alguém em vez de perguntar diretamente o que quer saber.',
    practice: 'Troque um “eu acho que” por um “eu sinto que” em uma conversa importante.',
    bridge:
      'O teste mostrou como você age. O seu mapa astral mostra por quê: se sua Lua pede distância ou proximidade, como sua Vênus se comunica e que padrão o seu céu repete. A Leitura Rápida do Momento Amoroso cruza o seu resultado de Ar com o seu mapa real.',
    shareLine: 'Analiso o que sinto antes de me permitir sentir.',
  },
  agua: {
    subtitle: 'A que sente tudo',
    howYouLove:
      'Você percebe o que ninguém fala. Lê um silêncio, nota uma mudança de tom, sente quando algo não vai bem. Ama com profundidade e cuida como poucas pessoas sabem cuidar.',
    pattern:
      'Você se entrega mais do que recebe e chama isso de amor. Fica esperando a pessoa perceber o quanto você faz e se magoa em silêncio quando ela não percebe. Depois de um tempo, a relação vira uma espera.',
    trap:
      'Confundir intensidade de sentimento com sinal de destino. Quanto mais você sofre por alguém, mais parece que “tem que ser”.',
    practice: 'Escreva três coisas que você precisa numa relação e que hoje não está pedindo.',
    bridge:
      'O teste mostrou como você age. O seu mapa astral mostra por quê: onde está sua Lua, o que sua Vênus busca e qual aspecto do seu céu explica a dificuldade de receber. A Leitura Rápida do Momento Amoroso cruza o seu resultado de Água com o seu mapa real.',
    shareLine: 'Me entrego mais do que recebo e chamo isso de amor.',
  },
};

/* ------------------------------------------------------------------ */
/* Mensagem do Direct                                                  */
/* ------------------------------------------------------------------ */

export const directMessage = (element: Element, firstName: string) =>
  `LEITURA ${ELEMENT_UPPER[element]} — ${firstName.trim()}`;

/* ------------------------------------------------------------------ */
/* Imagem para os stories                                              */
/* ------------------------------------------------------------------ */

export const SHARE_IMAGE = {
  heading: 'Meu Elemento Amoroso é',
  footer: (handle: string) => `Descubra o seu: @${handle}`,
  fileName: (element: Element) => `meu-elemento-amoroso-${element}.png`,
  shareTitle: 'Meu Elemento Amoroso',
} as const;

/* ------------------------------------------------------------------ */
/* Dados de nascimento                                                 */
/* ------------------------------------------------------------------ */

export const BIRTH = {
  title: 'Para preparar sua leitura',
  fields: {
    date: { label: 'Data de nascimento', placeholder: 'DD/MM/AAAA' },
    time: { label: 'Hora de nascimento', placeholder: 'HH:MM', optional: '(opcional)' },
    timeUnknown: 'Não sei a hora',
    city: { label: 'Cidade e estado onde nasceu', placeholder: 'Ex.: Belo Horizonte, MG' },
  },
  help:
    'Se você não souber a hora, a leitura usa os planetas e você pode enviar a hora depois para receber a versão completa sem custo.',
  cta: 'Salvar e ir para o Direct',
  back: 'Voltar ao resultado',
  errors: {
    date: 'Digite uma data válida no formato DD/MM/AAAA.',
    underage: 'A leitura é só para maiores de 18 anos.',
    time: 'Digite a hora no formato HH:MM ou marque “Não sei a hora”.',
    city: 'Digite a cidade e o estado onde você nasceu.',
  },
} as const;

/* ------------------------------------------------------------------ */
/* Obrigado                                                            */
/* ------------------------------------------------------------------ */

export const THANKS = {
  title: 'Agora é só enviar no Direct.',
  body: 'Se o Instagram não abriu sozinho, toque no botão abaixo e cole a mensagem na conversa.',
  messageLabel: 'Sua mensagem:',
  copyAgain: 'Copiar de novo',
  openDirect: 'Abrir o Direct',
  backToResult: 'Ver meu resultado de novo',
} as const;

/* ------------------------------------------------------------------ */
/* Cookies                                                             */
/* ------------------------------------------------------------------ */

export const COOKIES = {
  text: 'Usamos cookies de medição para entender de onde vêm as visitas. Você aceita?',
  accept: 'Aceitar',
  reject: 'Recusar',
} as const;

/* ------------------------------------------------------------------ */
/* Aviso de Privacidade (modal)                                        */
/* ------------------------------------------------------------------ */

export const PRIVACY = {
  title: 'Aviso de Privacidade — Soraia | Astrologia do Amor',
  version: `Versão ${LEGAL.privacyVersion}`,
  close: 'Fechar',
  sections: [
    `Quem cuida dos seus dados: ${LEGAL.companyName}, CNPJ ${LEGAL.cnpj}.\nContato para assuntos de privacidade: ${LEGAL.privacyEmail}.`,
    'O que coletamos: primeiro nome, @ do Instagram, e-mail, respostas do teste e, se você informar, data, hora e cidade de nascimento.',
    'Para que usamos: mostrar seu resultado, falar com você pelo Instagram sobre a sua leitura e, se você autorizar, enviar conteúdos e novidades por e-mail.',
    'Com quem compartilhamos: apenas com fornecedores de tecnologia necessários para o funcionamento do teste (hospedagem e banco de dados), alguns com servidores fora do Brasil. Não vendemos seus dados.',
    'Por quanto tempo: até 12 meses sem interação, ou até você pedir a exclusão.',
    'Seus direitos (LGPD, art. 18): confirmar, acessar, corrigir, excluir seus dados e revogar o consentimento. Peça pelo e-mail acima.',
    'Este teste é de autoconhecimento e entretenimento e é destinado a maiores de 18 anos.',
  ],
} as const;
