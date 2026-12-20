// 刻意不用 ES module，保证双击 index.html（file:// 协议）也能直接运行
const ORGANELLES = [
  {
    id: 'nucleus',
    name: '细胞核',
    en: 'Nucleus',
    tagline: '细胞的“指挥中心”，储存遗传信息。',
    detail:
      '核膜是双层膜结构，核膜上的核孔是大分子进出细胞核的通道。核内染色质由 DNA 和蛋白质组成，DNA 在这里进行复制与转录，产生 mRNA；核仁则负责合成 rRNA 并组装核糖体亚基。',
    partners: ['ribosome', 'er']
  },
  {
    id: 'mitochondrion',
    name: '线粒体',
    en: 'Mitochondrion',
    tagline: '细胞的“动力工厂”，有氧呼吸的主要场所。',
    detail:
      '线粒体有内外两层膜，内膜向内折叠形成嵴，极大地增加了有氧呼吸第三阶段酶的附着面积，基质中则进行第二阶段反应，最终合成 ATP。它含有自己的环状 DNA 和核糖体，是半自主性细胞器。',
    partners: ['er', 'nucleus', 'membrane']
  },
  {
    id: 'er',
    name: '内质网',
    en: 'Endoplasmic Reticulum',
    tagline: '蛋白质与脂质的合成、加工和运输车间。',
    detail:
      '粗面内质网表面附着核糖体，负责对新生肽链进行折叠与初步修饰；滑面内质网没有核糖体，主要合成脂质、储存 Ca²⁺ 并参与解毒。加工好的蛋白质被打包进囊泡，运往高尔基体。',
    partners: ['ribosome', 'golgi', 'nucleus']
  },
  {
    id: 'golgi',
    name: '高尔基体',
    en: 'Golgi Apparatus',
    tagline: '蛋白质的加工、分类与包装“物流中心”。',
    detail:
      '由扁平囊堆叠而成，接收内质网送来的囊泡，对蛋白质做进一步修饰（如糖基化），再按去向分拣并以囊泡形式发出：一部分运到细胞膜参与胞吐，一部分形成溶酶体。',
    partners: ['er', 'lysosome', 'membrane']
  },
  {
    id: 'lysosome',
    name: '溶酶体',
    en: 'Lysosome',
    tagline: '细胞的“消化车间”，分解衰老损伤的结构与外来物质。',
    detail:
      '内部含有多种水解酶，膜上的质子泵把腔内维持在 pH 约 4.5–5.0 的酸性环境，使水解酶只在溶酶体内发挥作用。它通过自噬清除受损的细胞器，也通过吞噬作用消化进入细胞的细菌等异物。',
    partners: ['golgi', 'mitochondrion', 'membrane']
  },
  {
    id: 'ribosome',
    name: '核糖体',
    en: 'Ribosome',
    tagline: '把 mRNA 翻译成蛋白质的“装配机器”。',
    detail:
      '由 rRNA 和蛋白质组成，没有膜结构。游离在细胞质中的核糖体合成细胞自身使用的蛋白质；附着在粗面内质网上的核糖体则合成分泌蛋白、膜蛋白和溶酶体中的水解酶。',
    partners: ['nucleus', 'er']
  },
  {
    id: 'membrane',
    name: '细胞膜',
    en: 'Plasma Membrane',
    tagline: '控制物质进出、识别信号并维持细胞内部环境。',
    detail:
      '以磷脂双分子层为基本支架，镶嵌着载体蛋白、通道蛋白和糖蛋白等，具有选择透过性。它通过自由扩散、协助扩散、主动运输和胞吞胞吐完成物质交换，膜上的受体还能把外界信号传入细胞。',
    partners: ['golgi', 'mitochondrion', 'lysosome']
  },
  {
    id: 'centrosome',
    name: '中心体',
    en: 'Centrosome',
    tagline: '动物细胞的微管组织中心，主导细胞分裂。',
    detail:
      '由两个互相垂直的中心粒及其周围的中心粒周物质组成。有丝分裂时复制后的两组中心体分别移向细胞两极，发出星射线形成纺锤体，把染色体平均拉向两个子细胞。',
    partners: ['nucleus', 'membrane']
  }
];

const svg = document.getElementById('cell');
const panelEmpty = document.getElementById('panel-empty');
const panelContent = document.getElementById('panel-content');
const elName = document.getElementById('p-name');
const elEn = document.getElementById('p-en');
const elTagline = document.getElementById('p-tagline');
const elDetail = document.getElementById('p-detail');
const elPartners = document.getElementById('p-partners');
const chipList = document.getElementById('chips');
const askLog = document.getElementById('ask-log');
const askSuggest = document.getElementById('ask-suggest');
const askForm = document.getElementById('ask-form');
const askInput = document.getElementById('ask-input');

const byId = new Map(ORGANELLES.map((item) => [item.id, item]));

let mode = 'explore';
let suppressClick = false;

function createChip(id) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.dataset.id = id;
  button.textContent = byId.get(id).name;
  button.addEventListener('click', () => select(id));
  return button;
}

const DEFAULT_QUESTIONS = [
  { label: '线粒体的功能？', q: '线粒体的功能是什么？' },
  { label: '内质网和谁协作？', q: '内质网和谁协作？' }
];

// 推荐问题跟着当前选中的结构走：没选中时给通用问题，选中后换成和它有关的问题
function renderSuggestions(id) {
  const item = id ? byId.get(id) : null;
  const questions = item
    ? [
        { label: `${item.name}的功能？`, q: `${item.name}的功能是什么？` },
        { label: `${item.name}和谁协作？`, q: `${item.name}和谁协作？` }
      ]
    : DEFAULT_QUESTIONS;

  askSuggest.replaceChildren(
    ...questions.map(({ label, q }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ask-chip';
      button.dataset.q = q;
      button.textContent = label;
      return button;
    })
  );
}

renderSuggestions(null);

function select(id) {
  const item = byId.get(id);
  if (!item) return;

  clearError();
  svg.classList.add('has-selection');
  svg.querySelectorAll('.organelle').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.id === id);
  });

  elName.textContent = item.name;
  elEn.textContent = item.en;
  elTagline.textContent = item.tagline;
  elDetail.textContent = item.detail;
  elPartners.replaceChildren(...item.partners.map(createChip));

  panelEmpty.hidden = true;
  panelContent.hidden = false;

  chipList.querySelectorAll('.chip').forEach((chip) => {
    chip.classList.toggle('is-active', chip.dataset.id === id);
  });

  renderSuggestions(id);

  if (TRANSPORT_IDS.includes(id)) {
    playTransport();
  } else {
    stopTransport();
  }

  if (id === 'mitochondrion') {
    playEnergy();
  } else {
    stopEnergy();
  }
}

function clearSelection() {
  clearError();
  stopTransport();
  stopEnergy();
  svg.classList.remove('has-selection');
  svg.querySelectorAll('.organelle').forEach((el) => el.classList.remove('is-active'));
  chipList.querySelectorAll('.chip').forEach((chip) => chip.classList.remove('is-active'));
  panelContent.hidden = true;
  panelEmpty.hidden = false;
  renderSuggestions(null);
}

svg.addEventListener('click', (event) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const target = event.target.closest('.organelle');
  if (mode === 'quiz') return;
  if (target) {
    select(target.dataset.id);
  } else {
    clearSelection();
  }
});

svg.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const target = event.target.closest('.organelle');
  if (!target) return;
  event.preventDefault();
  if (mode === 'quiz') return;
  select(target.dataset.id);
});

chipList.append(...ORGANELLES.map((item) => createChip(item.id)));

const panelError = document.getElementById('panel-error');

function showError(message) {
  panelError.textContent = message;
  panelError.hidden = false;
}

function clearError() {
  panelError.hidden = true;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const transportLayer = document.getElementById('transport');
const energyLayer = document.getElementById('energy');

// 二次贝塞尔曲线上进度 t（0→1）处的坐标
function pointOnCurve(route, t) {
  const u = 1 - t;
  const [x0, y0] = route.start;
  const [cx, cy] = route.control;
  const [x1, y1] = route.end;
  return [
    u * u * x0 + 2 * u * t * cx + t * t * x1,
    u * u * y0 + 2 * u * t * cy + t * t * y1
  ];
}

// 两段贝塞尔曲线：内质网 → 高尔基体顺面 → 细胞膜
const TRANSPORT_ROUTES = [
  { start: [453, 297], control: [500, 285], end: [549, 328] },
  { start: [598, 350], control: [660, 330], end: [708, 336] }
];
const TRANSPORT_IDS = ['er', 'golgi'];
const VESICLE_COUNT = 3;
const VESICLE_STAGGER = 350;
const VESICLE_DURATION = 1400;
const ROUTE_GAP = 2200;
let transportFrame = 0;

function stopTransport() {
  cancelAnimationFrame(transportFrame);
  transportLayer.replaceChildren();
}

function playTransport() {
  stopTransport();
  const vesicles = [];
  TRANSPORT_ROUTES.forEach((route, routeIndex) => {
    for (let i = 0; i < VESICLE_COUNT; i++) {
      const circle = document.createElementNS(SVG_NS, 'circle');
      circle.setAttribute('r', '7');
      circle.setAttribute('opacity', '0');
      transportLayer.append(circle);
      vesicles.push({ circle, route, delay: routeIndex * ROUTE_GAP + i * VESICLE_STAGGER });
    }
  });

  const startedAt = performance.now();

  function tick(now) {
    let pending = false;
    for (const vesicle of vesicles) {
      const t = (now - startedAt - vesicle.delay) / VESICLE_DURATION;
      if (t < 0) {
        pending = true;
        continue;
      }
      if (t >= 1) {
        vesicle.circle.setAttribute('opacity', '0');
        continue;
      }
      pending = true;
      const [x, y] = pointOnCurve(vesicle.route, t);
      vesicle.circle.setAttribute('cx', x.toFixed(1));
      vesicle.circle.setAttribute('cy', y.toFixed(1));
      vesicle.circle.setAttribute('opacity', Math.min(1, t / 0.15, (1 - t) / 0.2).toFixed(2));
    }
    if (pending) {
      transportFrame = requestAnimationFrame(tick);
    } else {
      stopTransport();
    }
  }

  transportFrame = requestAnimationFrame(tick);
}

// 线粒体合成的 ATP 送往耗能的结构：细胞核、内质网、细胞膜
const ENERGY_ROUTES = [
  { start: [190, 180], control: [205, 215], end: [252, 230] },
  { start: [610, 170], control: [575, 250], end: [456, 288] },
  { start: [610, 170], control: [650, 150], end: [690, 200] },
  { start: [200, 430], control: [160, 470], end: [122, 420] }
];
const ATP_SHAPE = 'M0,-7 L1.8,-1.8 L7,0 L1.8,1.8 L0,7 L-1.8,1.8 L-7,0 L-1.8,-1.8 Z';
const ATP_COUNT = 3;
const ATP_STAGGER = 400;
const ATP_DURATION = 1700;
let energyFrame = 0;

function stopEnergy() {
  cancelAnimationFrame(energyFrame);
  energyLayer.replaceChildren();
}

function playEnergy() {
  stopEnergy();
  const sparks = [];
  ENERGY_ROUTES.forEach((route) => {
    for (let i = 0; i < ATP_COUNT; i++) {
      const star = document.createElementNS(SVG_NS, 'path');
      star.setAttribute('d', ATP_SHAPE);
      star.setAttribute('opacity', '0');
      energyLayer.append(star);
      sparks.push({ star, route, delay: i * ATP_STAGGER });
    }
  });

  const startedAt = performance.now();

  function tick(now) {
    let pending = false;
    for (const spark of sparks) {
      const t = (now - startedAt - spark.delay) / ATP_DURATION;
      if (t < 0) {
        pending = true;
        continue;
      }
      if (t >= 1) {
        spark.star.setAttribute('opacity', '0');
        continue;
      }
      pending = true;
      const [x, y] = pointOnCurve(spark.route, t);
      spark.star.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      spark.star.setAttribute('opacity', Math.min(1, t / 0.15, (1 - t) / 0.2).toFixed(2));
    }
    if (pending) {
      energyFrame = requestAnimationFrame(tick);
    } else {
      stopEnergy();
    }
  }

  energyFrame = requestAnimationFrame(tick);
}

function applyHash() {
  if (mode !== 'explore') return;
  let id = location.hash.slice(1);
  if (!id) return;
  try {
    id = decodeURIComponent(id);
  } catch {
    // 哈希不是合法的百分号编码时，按原样匹配
  }
  if (byId.has(id)) {
    select(id);
    return;
  }
  clearSelection();
  showError(
    `未找到结构“${id}”，已回到初始状态。可用的 id：${ORGANELLES.map((item) => item.id).join('、')}`
  );
}

window.addEventListener('hashchange', applyHash);
applyHash();

const modeSwitch = document.querySelector('.mode-switch');
const modeExplore = document.getElementById('mode-explore');
const modeQuiz = document.getElementById('mode-quiz');
const allStructures = document.getElementById('all-structures');
const quiz = document.getElementById('quiz');
const quizProgress = document.getElementById('quiz-progress');
const quizQuestion = document.getElementById('quiz-question');
const quizOptions = document.getElementById('quiz-options');
const quizFeedback = document.getElementById('quiz-feedback');
const quizFeedbackMain = document.getElementById('quiz-feedback-main');
const quizFeedbackExtra = document.getElementById('quiz-feedback-extra');
const quizNext = document.getElementById('quiz-next');
const lengthButtons = [...document.querySelectorAll('.length-btn')];

let quizState = null;
let quizLength = 8;
let quizTimer = 0;

function clearQuizTimer() {
  clearTimeout(quizTimer);
}

function shuffle(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function highlightOnly(id) {
  svg.classList.add('has-selection');
  svg.querySelectorAll('.organelle').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.id === id);
  });
}

function setMode(next) {
  mode = next;
  const isQuiz = next === 'quiz';
  clearQuizTimer();
  modeSwitch.classList.toggle('is-quiz', isQuiz);
  modeExplore.classList.toggle('is-active', !isQuiz);
  modeQuiz.classList.toggle('is-active', isQuiz);
  clearSelection();
  panelEmpty.hidden = isQuiz;
  allStructures.hidden = isQuiz;
  quiz.hidden = !isQuiz;
  if (isQuiz) startQuiz();
}

function startQuiz() {
  clearQuizTimer();
  quizState = {
    deck: shuffle(ORGANELLES).slice(0, quizLength),
    index: 0,
    score: 0,
    answered: false,
    finished: false
  };
  renderQuestion();
}

function renderQuestion() {
  const target = quizState.deck[quizState.index];
  const askByStructure = quizState.index % 2 === 0;
  quizState.answered = false;

  quizProgress.textContent = `第 ${quizState.index + 1} / ${quizState.deck.length} 题 · 得分 ${quizState.score}`;
  quizQuestion.textContent = askByStructure
    ? '图中高亮的结构是哪一个？'
    : `“${target.tagline}”描述的是哪个结构？`;
  quizFeedback.hidden = true;
  quizNext.hidden = true;

  if (askByStructure) {
    highlightOnly(target.id);
  } else {
    svg.classList.remove('has-selection');
    svg.querySelectorAll('.organelle').forEach((el) => el.classList.remove('is-active'));
  }

  const distractors = shuffle(ORGANELLES.filter((item) => item.id !== target.id)).slice(0, 3);
  quizOptions.replaceChildren(
    ...shuffle([target, ...distractors]).map((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'quiz-option';
      button.dataset.id = item.id;
      button.textContent = item.name;
      button.addEventListener('click', () => answer(item.id, button));
      return button;
    })
  );
}

function answer(choiceId, button) {
  if (quizState.answered) return;
  quizState.answered = true;
  const target = quizState.deck[quizState.index];
  const correct = choiceId === target.id;
  if (correct) quizState.score += 1;

  quizOptions.querySelectorAll('.quiz-option').forEach((option) => {
    option.disabled = true;
    if (option.dataset.id === target.id) option.classList.add('is-correct');
  });
  if (!correct) button.classList.add('is-wrong');

  highlightOnly(target.id);

  quizProgress.textContent = `第 ${quizState.index + 1} / ${quizState.deck.length} 题 · 得分 ${quizState.score}`;
  quizFeedbackMain.textContent =
    (correct ? '回答正确。' : `回答错误，正确答案是「${target.name}」。`) + target.tagline;
  const chosen = byId.get(choiceId);
  quizFeedbackExtra.textContent = `你选的「${chosen.name}」其实是：${chosen.tagline}`;
  quizFeedbackExtra.hidden = correct;
  quizFeedback.className = `quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}`;
  quizFeedback.hidden = false;

  if (quizState.index + 1 < quizState.deck.length) {
    quizNext.textContent = '下一题';
    quizNext.hidden = false;
  } else {
    quizNext.hidden = true;
    quizTimer = setTimeout(renderResult, 1500);
  }
}

function renderResult() {
  quizState.finished = true;
  svg.classList.remove('has-selection');
  svg.querySelectorAll('.organelle').forEach((el) => el.classList.remove('is-active'));
  quizProgress.textContent = '本轮结束';
  quizQuestion.textContent = `你答对了 ${quizState.score} / ${quizState.deck.length} 题。`;
  quizOptions.replaceChildren();
  quizFeedback.hidden = true;
  quizNext.textContent = '再来一轮';
  quizNext.hidden = false;
}

modeExplore.addEventListener('click', () => setMode('explore'));
modeQuiz.addEventListener('click', () => setMode('quiz'));
lengthButtons.forEach((button) => {
  button.addEventListener('click', () => {
    quizLength = Number(button.dataset.length);
    lengthButtons.forEach((item) => item.classList.toggle('is-active', item === button));
    startQuiz();
  });
});
quizNext.addEventListener('click', () => {
  if (quizState.finished) {
    startQuiz();
    return;
  }
  quizState.index += 1;
  renderQuestion();
});

const ASK_ALIASES = {
  er: ['er'],
  golgi: ['高尔基'],
  membrane: ['质膜']
};

const ASK_FALLBACK = `我目前只认识图中的 8 个结构：${ORGANELLES.map((item) => item.name).join('、')}。可以试试问“线粒体的功能是什么”“内质网和谁协作”“线粒体和高尔基体有什么区别”。`;

function matchesAlias(text, lower, alias) {
  return /^[a-z\s]+$/.test(alias) ? new RegExp(`\\b${alias}\\b`).test(lower) : text.includes(alias);
}

function findStructures(text) {
  const lower = text.toLowerCase();
  return ORGANELLES.filter((item) => {
    if (text.includes(item.name)) return true;
    const aliases = ASK_ALIASES[item.id] || [];
    if (aliases.some((alias) => matchesAlias(text, lower, alias))) return true;
    return item.en.toLowerCase().split(' ').every((word) => new RegExp(`\\b${word}\\b`).test(lower));
  });
}

function detectIntent(text) {
  if (/区别|不同|差异|比较|对比/.test(text)) return 'compare';
  if (/协作|关系|联系|关联|配合|和谁|与谁/.test(text)) return 'relation';
  if (/有哪些|所有|全部|几个结构|多少/.test(text)) return 'list';
  return 'intro';
}

function answerQuestion(question) {
  const items = findStructures(question);
  const intent = detectIntent(question);

  if (items.length === 0) {
    if (intent === 'list') {
      return {
        text: `图中的 8 个结构是：${ORGANELLES.map((item) => item.name).join('、')}。想了解哪一个？`,
        ids: []
      };
    }
    return { text: ASK_FALLBACK, ids: [] };
  }

  if (items.length >= 2) {
    const [first, second] = items;
    const related = first.partners.includes(second.id) || second.partners.includes(first.id);
    const text =
      items.map((item) => `「${item.name}」${item.tagline}`).join('；') +
      (items.length === 2 ? (related ? '两者有协作关系。' : '两者没有直接的协作关系。') : '');
    return { text, ids: items.map((item) => item.id) };
  }

  const item = items[0];
  if (intent === 'relation') {
    const partners = item.partners.map((id) => byId.get(id));
    return {
      text: `${item.name}和这些结构协作：${partners.map((p) => `${p.name}（${p.tagline}）`).join('；')}`,
      ids: [item.id, ...item.partners]
    };
  }

  return { text: `${item.name}（${item.en}）：${item.tagline}${item.detail}`, ids: [item.id] };
}

function highlightStructures(ids) {
  svg.classList.toggle('has-selection', ids.length > 0);
  svg.querySelectorAll('.organelle').forEach((el) => {
    el.classList.toggle('is-active', ids.includes(el.dataset.id));
  });
}

function appendMessage(role, text) {
  const message = document.createElement('p');
  message.className = `ask-msg ${role === 'user' ? 'is-user' : 'is-ai'}`;
  message.textContent = text;
  askLog.append(message);
  askLog.scrollTop = askLog.scrollHeight;
}

// 回答逐字打出来，先停一下再开始，避免一瞬间弹出一大段
const typingJobs = new Set();

function finishTyping() {
  for (const job of typingJobs) {
    clearTimeout(job.timer);
    job.message.textContent = job.text;
  }
  typingJobs.clear();
}

function typeMessage(text) {
  const message = document.createElement('p');
  message.className = 'ask-msg is-ai';
  askLog.append(message);
  askLog.scrollTop = askLog.scrollHeight;

  const chars = [...text];
  const step = Math.max(1, Math.round(chars.length / 80));
  const job = { message, text, timer: 0 };
  let index = 0;

  const tick = () => {
    index = Math.min(chars.length, index + step);
    message.textContent = chars.slice(0, index).join('');
    askLog.scrollTop = askLog.scrollHeight;
    if (index >= chars.length) {
      typingJobs.delete(job);
      return;
    }
    job.timer = setTimeout(tick, 25);
  };

  job.timer = setTimeout(tick, 300);
  typingJobs.add(job);
}

function submitQuestion(text) {
  finishTyping();
  appendMessage('user', text);
  const answer = answerQuestion(text);
  typeMessage(answer.text);
  // 测验进行中不动细胞图，避免把题目里高亮的结构改掉
  if (mode !== 'explore') return;
  clearSelection();
  highlightStructures(answer.ids);
}

askForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = askInput.value.trim();
  askInput.value = '';
  if (!text) {
    appendMessage('ai', '请先输入你的问题。');
    return;
  }
  submitQuestion(text);
});

askSuggest.addEventListener('click', (event) => {
  const chip = event.target.closest('.ask-chip');
  if (chip) submitQuestion(chip.dataset.q);
});

appendMessage('ai', '你好！可以问我这 8 个结构的功能和协作关系，比如“线粒体的功能是什么”。');

const view = { scale: 1, rotate: 0, x: 0, y: 0 };
const ZOOM_STEP = 1.25;
const WHEEL_STEP = 1.15;
const ZOOM_MAX = 4;
const viewZoomIn = document.getElementById('view-zoom-in');
const viewZoomOut = document.getElementById('view-zoom-out');
const viewRotate = document.getElementById('view-rotate');
const viewReset = document.getElementById('view-reset');

function applyView() {
  svg.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale}) rotate(${view.rotate}deg)`;
  viewZoomIn.disabled = view.scale >= ZOOM_MAX;
  viewZoomOut.disabled = view.scale <= 1;
}

function zoomBy(factor) {
  view.scale = Math.min(ZOOM_MAX, Math.max(1, view.scale * factor));
  if (view.scale === 1) {
    view.x = 0;
    view.y = 0;
  }
  applyView();
}

viewZoomIn.addEventListener('click', () => zoomBy(ZOOM_STEP));
viewZoomOut.addEventListener('click', () => zoomBy(1 / ZOOM_STEP));
viewRotate.addEventListener('click', () => {
  view.rotate = (view.rotate + 45) % 360;
  applyView();
});
viewReset.addEventListener('click', () => {
  view.scale = 1;
  view.rotate = 0;
  view.x = 0;
  view.y = 0;
  applyView();
});

// 鼠标停在细胞图上滚动滚轮即可缩放；此时不再滚动页面，滚到页面其它位置照常滚动
svg.addEventListener(
  'wheel',
  (event) => {
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? WHEEL_STEP : 1 / WHEEL_STEP);
  },
  { passive: false }
);

let drag = null;

svg.addEventListener('pointerdown', (event) => {
  suppressClick = false;
  if (event.pointerType !== 'mouse' || event.button !== 0 || view.scale <= 1) return;
  drag = { startX: event.clientX, startY: event.clientY, originX: view.x, originY: view.y, moved: false };
});

window.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    svg.classList.add('is-dragging');
  }
  view.x = drag.originX + dx;
  view.y = drag.originY + dy;
  applyView();
});

window.addEventListener('pointerup', () => {
  if (!drag) return;
  suppressClick = drag.moved;
  svg.classList.remove('is-dragging');
  drag = null;
});

applyView();

const intro = document.getElementById('intro');
const introHint = document.getElementById('intro-hint');
const introChars = [...document.querySelectorAll('#intro-title span')];
let introStage = 0;

function introAdvance() {
  if (introStage === 0) {
    introStage = 1;
    intro.classList.add('is-revealing');
    introChars.at(-1).addEventListener(
      'animationend',
      () => {
        introStage = 2;
        introHint.textContent = '再次点击，进入细胞';
        intro.classList.add('is-ready');
      },
      { once: true }
    );
  } else if (introStage === 2) {
    introStage = 3;
    intro.classList.add('is-leaving');
    document.documentElement.classList.remove('intro-lock');
    setTimeout(() => intro.remove(), 600);
  }
}

intro.addEventListener('click', introAdvance);
intro.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  introAdvance();
});
document.documentElement.classList.add('intro-lock');
