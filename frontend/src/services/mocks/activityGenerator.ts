import {
  ActivityDifficulty,
  ActivityQuestion,
  QuestionFormat,
  SingleQuestionType,
  StudyContent,
  Subject,
} from '@/types/domain';
import { generateId } from '@/utils/cn';

interface QuestionSeed {
  topicMatch: string[];
  multiple_choice: {
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
  true_false: {
    prompt: string;
    correctAnswer: 'Verdadeiro' | 'Falso';
    explanation: string;
  };
  discursive: {
    prompt: string;
    correctAnswer: string;
    expectedKeywords: string[];
    explanation: string;
  };
}

const QUESTION_BANK: QuestionSeed[] = [
  {
    topicMatch: ['big-o', 'busca binária', 'merge sort', 'tabela hash', 'algoritmo', 'complexidade'],
    multiple_choice: {
      prompt: 'Qual é o comportamento assintótico da Busca Binária ao procurar um elemento em um array ordenado de tamanho n?',
      options: [
        'O(log n), pois reduz o espaço de busca pela metade a cada passo.',
        'O(n), pois percorre linearmente cada posição.',
        'O(n log n), pois exige reordenação prévia a cada consulta.',
        'O(n²), devido aos laços aninhados de verificação.',
      ],
      correctAnswer: 'O(log n), pois reduz o espaço de busca pela metade a cada passo.',
      explanation: 'A divisão sucessiva do intervalo ordenado por 2 produz uma árvore de decisão de altura log₂(n).',
    },
    true_false: {
      prompt: 'O algoritmo Merge Sort possui complexidade de tempo O(n log n) tanto no caso médio quanto no pior caso.',
      correctAnswer: 'Verdadeiro',
      explanation: 'Verdadeiro. A etapa de divisão tem profundidade log n e a intercalação (merge) visita n elementos por nível.',
    },
    discursive: {
      prompt: 'Explique por que uma Tabela Hash pode degradar de O(1) para O(n) no pior caso e como evitar esse cenário.',
      correctAnswer: 'Ocorre quando há muitas colisões na mesma posição; evita-se com boa função de hash e redimensionamento (rehashing).',
      expectedKeywords: ['colis', 'hash', 'fator', 'lista', 'O(1)'],
      explanation: 'Quando muitas chaves colidem no mesmo bucket, a busca percorre a lista encadeada inteira O(n). Um bom espalhamento e controle do fator de carga mantêm O(1).',
    },
  },
  {
    topicMatch: ['árvore', 'avl', 'balanceamento', 'rotações', 'abb'],
    multiple_choice: {
      prompt: 'Qual condição define que um nó em uma Árvore AVL está balanceado?',
      options: [
        'A diferença de altura entre suas subárvores esquerda e direita pertence a {-1, 0, 1}.',
        'Todos os nós folhas estão exatamente na mesma profundidade absoluta.',
        'A árvore possui apenas filhos à direita para otimizar percursos.',
        'O número total de nós da árvore é uma potência exata de 2.',
      ],
      correctAnswer: 'A diferença de altura entre suas subárvores esquerda e direita pertence a {-1, 0, 1}.',
      explanation: 'O fator de balanceamento em árvores AVL é calculado como Altura(Direita) - Altura(Esquerda) e deve permanecer entre -1 e +1.',
    },
    true_false: {
      prompt: 'Em uma Árvore Binária de Busca (ABB) não balanceada, a inserção de elementos já ordenados pode degenerar a árvore em uma lista ligada de altura O(n).',
      correctAnswer: 'Verdadeiro',
      explanation: 'Verdadeiro. Sem rotações de balanceamento, chaves crescentes são inseridas apenas como filhos à direita.',
    },
    discursive: {
      prompt: 'Descreva o papel das rotações simples e duplas em uma árvore AVL após uma operação de inserção.',
      correctAnswer: 'Restaurar o fator de balanceamento para o intervalo [-1, 1] mantendo a propriedade de ordem da árvore binária de busca em tempo O(1).',
      expectedKeywords: ['balanceamento', 'altura', 'ordem', 'subárvore', 'log'],
      explanation: 'As rotações reestruturam localmente os ponteiros dos nós desbalanceados em tempo constante O(1), preservando a busca em O(log n).',
    },
  },
  {
    topicMatch: ['cálculo', 'teorema fundamental', 'integral', 'edo', 'derivada', 'primitiva'],
    multiple_choice: {
      prompt: 'Segundo o Teorema Fundamental do Cálculo, se F(x) é uma primitiva contínua de f(x) no intervalo [a, b], como se calcula a integral definida de f(x) de a até b?',
      options: [
        'F(b) - F(a)',
        'f(b) + f(a)',
        'F\'(b) - F\'(a)',
        '(F(b) * F(a)) / 2',
      ],
      correctAnswer: 'F(b) - F(a)',
      explanation: 'A integral definida de uma taxa de variação f(x) entre a e b corresponde à variação líquida da sua antiderivada F(b) - F(a).',
    },
    true_false: {
      prompt: 'Uma Equação Diferencial Ordinária (EDO) de primeira ordem é dita separável quando pode ser escrita na forma g(y)dy = h(x)dx.',
      correctAnswer: 'Verdadeiro',
      explanation: 'Verdadeiro. Separando as variáveis dependentes e independentes em lados opostos, basta integrar ambos os membros.',
    },
    discursive: {
      prompt: 'Explique a importância da constante de integração C ao resolver uma equação diferencial ordinária sem condição de contorno inicial.',
      correctAnswer: 'Representa a família infinita de curvas solução cuja derivada resulta na equação original, antes de fixar um ponto inicial y(x0) = y0.',
      expectedKeywords: ['família', 'soluç', 'condição', 'inicial', 'derivada'],
      explanation: 'Como a derivada de qualquer constante é zero, infinitas funções paralelas satisfazem a EDO até que um Problema de Valor Inicial (PVI) determine C.',
    },
  },
  {
    topicMatch: ['cache', 'memória', 'localidade', 'lru', 'write-back', 'arquitetura', 'risc'],
    multiple_choice: {
      prompt: 'Na hierarquia de memória, qual estratégia posterga a atualização da memória principal até que o bloco modificado na cache seja substituído?',
      options: [
        'Write-Back',
        'Write-Through',
        'Mapeamento Direto Puro',
        'Flush Instantâneo',
      ],
      correctAnswer: 'Write-Back',
      explanation: 'No modo Write-Back, utiliza-se um bit de modificação (dirty bit) e a escrita na RAM só ocorre quando a linha é desalojada da cache.',
    },
    true_false: {
      prompt: 'A localidade espacial justifica a transferência de um bloco contíguo de bytes para a memória cache sempre que ocorre um cache miss.',
      correctAnswer: 'Verdadeiro',
      explanation: 'Verdadeiro. Ao percorrer vetores ou instruções sequenciais, os endereços vizinhos ao endereço atual serão requisitados logo em seguida.',
    },
    discursive: {
      prompt: 'Compare as políticas de escrita Write-Through e Write-Back em termos de tráfego no barramento de memória e consistência de dados.',
      correctAnswer: 'Write-Through mantém cache e RAM sempre consistentes mas gera alto tráfego; Write-Back reduz escritas na RAM usando dirty bit.',
      expectedKeywords: ['barramento', 'consistência', 'ram', 'dirty', 'escrita'],
      explanation: 'Write-Through escreve simultaneamente na cache e na RAM, enquanto Write-Back acumula alterações na cache e só grava na memória principal ao substituir o bloco.',
    },
  },
];

function extractSentences(text: string): string[] {
  return text
    .split(/[.\n!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 25);
}

function buildContextualQuestion(
  index: number,
  type: SingleQuestionType,
  difficulty: ActivityDifficulty,
  subject: Subject,
  content: StudyContent
): ActivityQuestion {
  const combinedText = `${subject.name} ${content.title} ${content.body} ${content.keyTopics.join(' ')}`.toLowerCase();

  const matchedSeeds = QUESTION_BANK.filter((seed) =>
    seed.topicMatch.some((kw) => combinedText.includes(kw))
  );

  const sentences = extractSentences(content.body);
  const keyTopic = content.keyTopics[index % Math.max(1, content.keyTopics.length)] || content.title;

  if (matchedSeeds.length > 0 && index < matchedSeeds.length) {
    const seed = matchedSeeds[index % matchedSeeds.length];
    if (type === 'multiple_choice') {
      return {
        id: generateId('q'),
        type,
        difficulty,
        prompt: seed.multiple_choice.prompt,
        options: seed.multiple_choice.options,
        correctAnswer: seed.multiple_choice.correctAnswer,
        explanation: seed.multiple_choice.explanation,
      };
    }
    if (type === 'true_false') {
      return {
        id: generateId('q'),
        type,
        difficulty,
        prompt: seed.true_false.prompt,
        options: ['Verdadeiro', 'Falso'],
        correctAnswer: seed.true_false.correctAnswer,
        explanation: seed.true_false.explanation,
      };
    }
    return {
      id: generateId('q'),
      type: 'discursive',
      difficulty,
      prompt: seed.discursive.prompt,
      correctAnswer: seed.discursive.correctAnswer,
      expectedKeywords: seed.discursive.expectedKeywords,
      explanation: seed.discursive.explanation,
    };
  }

  const refSentence =
    sentences[index % Math.max(1, sentences.length)] ||
    `O conceito de ${keyTopic} é central para o domínio prático de ${subject.name}.`;

  if (type === 'multiple_choice') {
    const correctOption = `${refSentence}.`;
    const options = [
      correctOption,
      `O conceito de ${keyTopic} aplica-se exclusivamente a cenários estáticos sem relação com ${subject.name}.`,
      `Em ${subject.name}, ${keyTopic} dispensa validação experimental ou análise de pré-condições.`,
      `A abordagem descrita em "${content.title}" substitui integralmente os fundamentos teóricos da disciplina.`,
    ];
    return {
      id: generateId('q'),
      type: 'multiple_choice',
      difficulty,
      prompt: `Com base no material "${content.title}" (${subject.name}), assinale a afirmativa correta sobre ${keyTopic}:`,
      options,
      correctAnswer: correctOption,
      explanation: `De acordo com o material de referência "${content.title}", a proposição correta reflete diretamente a síntese: "${refSentence}".`,
    };
  }

  if (type === 'true_false') {
    const isTrueVariant = index % 2 === 0;
    const prompt = isTrueVariant
      ? `Segundo o material "${content.title}", ${refSentence.charAt(0).toLowerCase() + refSentence.slice(1)}.`
      : `De acordo com "${content.title}", o estudo de ${keyTopic} é irrelevante e contradiz os princípios de ${subject.name}.`;
    return {
      id: generateId('q'),
      type: 'true_false',
      difficulty,
      prompt,
      options: ['Verdadeiro', 'Falso'],
      correctAnswer: isTrueVariant ? 'Verdadeiro' : 'Falso',
      explanation: isTrueVariant
        ? `Verdadeiro. A afirmação corresponde fielmente ao conteúdo registrado em "${content.title}".`
        : `Falso. O material destaca justamente a importância de ${keyTopic} dentro de ${subject.name}.`,
    };
  }

  return {
    id: generateId('q'),
    type: 'discursive',
    difficulty,
    prompt: `Com base no material "${content.title}", sintetize com suas palavras o conceito principal relacionado a "${keyTopic}" e sua aplicação em ${subject.name}.`,
    correctAnswer: refSentence,
    expectedKeywords: [keyTopic.split(' ')[0].toLowerCase()],
    explanation: `Síntese esperada com base no seu material: "${refSentence}".`,
  };
}

export function generateSimulatedQuestions(params: {
  subject: Subject;
  content: StudyContent;
  count: number;
  difficulty: ActivityDifficulty;
  format: QuestionFormat;
}): ActivityQuestion[] {
  const { subject, content, count, difficulty, format } = params;
  const cycleTypes: SingleQuestionType[] = ['multiple_choice', 'true_false', 'discursive'];

  const questions: ActivityQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const resolvedType: SingleQuestionType =
      format === 'mixed' ? cycleTypes[i % cycleTypes.length] : format;

    questions.push(
      buildContextualQuestion(i, resolvedType, difficulty, subject, content)
    );
  }

  return questions;
}

export function evaluateAnswer(question: ActivityQuestion, userAnswer: string): boolean {
  const cleanedUser = userAnswer.trim().toLowerCase();
  if (!cleanedUser) return false;

  if (question.type === 'multiple_choice' || question.type === 'true_false') {
    return cleanedUser === question.correctAnswer.trim().toLowerCase();
  }

  // Discursive validation: requires minimum meaningful length and either keyword match or conceptual overlap
  if (cleanedUser.length < 12) return false;
  if (question.expectedKeywords && question.expectedKeywords.length > 0) {
    const matchedAny = question.expectedKeywords.some((kw) =>
      cleanedUser.includes(kw.toLowerCase())
    );
    if (matchedAny) return true;
  }

  // Fallback for open academic synthesis when student writes a substantive explanation (>= 25 chars)
  return cleanedUser.length >= 25;
}
