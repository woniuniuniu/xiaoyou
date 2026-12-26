export type Size = 'big' | 'small';
export type Plan = { title?: string; size: Size; steps: string[]; priority: boolean };
export type Task = Omit<Plan, 'steps'> & {
  id: string;
  title: string;
  original?: string;
  date: string;
  steps: { title: string; done: boolean }[];
  done: boolean;
  completedOn?: string;
  paid: boolean;
  daily: boolean;
};
export type Book = {
  tasks: Task[];
  stock: Record<Size, number>;
  fed: number;
  auto: boolean;
  pin: boolean;
  laptop: boolean;
};
export const fresh = (): Book => ({
  tasks: [],
  stock: { big: 0, small: 0 },
  fed: 0,
  auto: true,
  pin: false,
  laptop: true,
});
export function today(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
const templates: [RegExp, string[]][] = [
  [
    /剪辑|剪.*片|剪.*视频|交片/,
    ['筛选素材，排好镜头', '完成粗剪和节奏调整', '校对字幕、配乐和画面', '导出并检查成片'],
  ],
  [/脚本|文案|文章|稿件|稿子/, ['列出核心观点', '写好开头与段落提纲', '完成正文', '通读并定稿']],
  [
    /视频|短片|拍摄|vlog/i,
    ['确定选题与分镜', '拍摄主画面和补充镜头', '剪辑并校对字幕', '导出成片，检查封面'],
  ],
  [/开发|上线|应用|网站|程序/, ['列出最小功能清单', '实现主要交互', '验证异常和边界情况', '打包并试用']],
  [/提案|方案|企划|汇报|演示|ppt|策划/i, ['确认目标和受众', '收集资料与案例', '完成初稿', '预演并修改']],
  [/旅行|搬家|婚礼|活动筹备/, ['确认时间和预算', '列出清单并预订', '核对安排和物品']],
];
// Prefer a short goal clause to a list of intermediate steps. Keep the full
// source separately, including when the offline heuristic misses the intent.
const width = (s:string) => Array.from(s).reduce((n,c) => n + (c.charCodeAt(0) < 128 ? 1 : 2), 0);
const goalWords = /制作|拍摄|剪辑|写|撰写|开发|设计|完成|策划|准备|整理|购买|列出|发布|汇报|交付|上线|筹备|安排|更新|修复|搭建|改版|优化|规划|研究|联系|回复|确认|提交|做/;
const deliverable = /评测视频|视频脚本|短视频|视频|短片|脚本|文案|稿件|文章|方案|报告|提案|演示|项目|网站|应用|原型|产品|活动|旅行|婚礼|会议|搬家|清单|计划|PPT/i;
function clauses(text:string) {
  return text.split(/[,，；;、。！？\n]|然后|接着|最后|(?:^|\s)\d+[.、]\s*/u)
    .map(s => s.trim().replace(/^[-•]\s*/, '')).filter(Boolean);
}
function cleanGoal(s:string) {
  return s.replace(/^(?:请|帮我|麻烦|目的是为了|希望能|想请你|(?:今天|明天|后天)?我(?:想要?|希望|准备|打算|需要|要)|今天|明天|后天|每天|每日|这周|下周|尽快|优先|紧急|马上|先|需要|要|记得|任务[：:]|目标[：:]|\s)+/, '')
    .replace(/(制作|做|拍摄|剪辑|写|设计|开发|录制|准备|完成)(?:一下|一[个份条篇支段套场期]|关于|有关)+/g, '$1')
    .replace(/([a-zA-Z0-9])\s*的\s*(?=开箱|评测|发布|使用|体验)/g, '$1 ')
    .replace(/(?:的)?(?:整个)?(?:相关)?(?:工作|任务)$/, '').trim();
}
function compact(s:string, budget:number) {
  if (!Intl.Segmenter) return Array.from(s).slice(0, Math.floor(budget/2)).join('');
  const segments = new Intl.Segmenter('zh', {granularity:'word'}).segment(s);
  let out = '';
  for (const {segment} of segments) {
    if (width(out + segment) > budget) break;
    out += segment;
  }
  return out.trim().replace(/[的是和与把将给及或在，：、]$/, '').trim();
}
export function summarize(text:string, proposed?:string) {
  if (width(text) <= 24 && !/[\r\n]/.test(text)) return text;
  const ai = proposed?.trim();
  if (ai && width(ai) <= 30 && !/[\r\n]|…|\.{3}/.test(ai)) return ai;
  const parts = clauses(text).map(cleanGoal).filter(Boolean);
  const score = (s:string) => (goalWords.test(s) ? 3 : 0) + (deliverable.test(s) ? 4 : 0)
    + (/^(最终目标|目标|重点)/.test(s) ? 3 : 0) - (/^(?:因为|另外|注意|要求|包括|比如|背景|关于|为了|如果|不要|记住)/.test(s) ? 5 : 0);
  const best = parts.reduce((a,b) => score(b) > score(a) ? b : a, parts[0] || text.trim());
  let subject = best.replace(/^(?:在|于).{1,12}?(?:之前|前|以内|内|期间)/,'').trim();
  if (width(subject) > 24) {
    const start = subject.search(goalWords);
    if (start > 0 && start < 18 && /(?:要|需|帮|把|请|日|点|周|前|上|中|为)/.test(subject.slice(0,start))) subject = subject.slice(start);
    const end = subject.match(deliverable);
    if (end && (end.index ?? 0) >= 2) subject = subject.slice(0, end.index! + end[0].length);
  }
  if (subject && width(subject) <= 25) return subject;
  const words = subject.match(/[a-zA-Z][a-zA-Z0-9.+-]*(?: [A-Za-z0-9.+-]+)*/);
  const kind = subject.match(deliverable)?.[0];
  const action = subject.match(goalWords)?.[0] || '';
  if (kind && words && !words[0].includes(kind)) {
    const label = [action,words[0],kind].filter(Boolean).join(' ');
    if (width(label) <= 26) return label;
  }
  const short = compact(subject, kind ? 24-width(kind) : 24);
  if (short && kind && !short.includes(kind)) return short + kind;
  return short || Array.from(subject || text).slice(0,12).join('');
}

export function summarizeExisting(task:Task) {
  if (task.original !== undefined) return;
  const title = summarize(task.title);
  if (title !== task.title) {
    task.original = task.title;
    task.title = title;
  }
}

export function localPlan(title: string): Plan {
  const priority = /尽快|优先|紧急|马上|先发|急需|前交|截止|加急|等.*确认/.test(title);
  const parts = clauses(title);
  if (parts.length > 1) {
    let steps = parts;
    if (width(title) > 36 && parts.length <= 80) {
      const goal = summarize(title);
      const actions = parts.filter(s => summarize(s) !== goal && cleanGoal(s) !== goal && !/^(?:背景|备注|注意|要求|因为|希望|记得)/.test(s));
      if (actions.length >= 2) steps = actions;
      steps = steps.slice(0,8).map(s => width(s) > 64 ? summarize(s) : s);
    }
    return { size: 'big', priority, steps: steps.slice(0,8) };
  }
  if (
    /^(?:先|今天|马上|尽快|帮我|给.*?)(?=发|回|确认|提醒)/.test(title) ||
    /^(发给|发一|回复|回电|检查|发送|确认|预约|买|上传|转发|提交|发布|催|转账|交付)|^.{0,6}(发给|回复|确认一下)|^[1-9]分钟/.test(
      title,
    )
  )
    return { size: 'small', priority, steps: [] };
  const match = templates.find(([re]) => re.test(title));
  if (match || /完成.*项目|小时|一整天|大扫除|制作|筹备|复习|整理全部/.test(title))
    return { size: 'big', priority, steps: match?.[1] ?? ['列出要完成的内容', '逐项执行', '核对并收尾'] };
  return { size: 'small', priority, steps: [] };
}
export function planOK(p: Plan) {
  return (
    p &&
    ['big', 'small'].includes(p.size) &&
    typeof p.priority === 'boolean' &&
    (p.title === undefined || typeof p.title === 'string') &&
    Array.isArray(p.steps) &&
    p.steps.length <= 8 &&
    p.steps.every((s) => typeof s === 'string' && s.trim() && s.length < 160) &&
    (p.size === 'big' ? p.steps.length >= 2 : p.steps.length === 0)
  );
}
export function makeTask(title: string, plan = localPlan(title), date = today()): Task {
  const summary = summarize(title, plan.title);
  return {
    size: plan.size, priority: plan.priority,
    title: summary,
    original: summary === title ? undefined : title,
    date,
    id: crypto.getRandomValues(new Uint32Array(4)).join('-'),
    done: false,
    paid: false,
    daily: false,
    steps: plan.steps.map((title) => ({ title, done: false })),
  };
}
export function tick(book: Book, t: Task): Size | null {
  t.done = !t.done;
  t.completedOn = t.done ? today() : undefined;
  if (!t.done) return null;
  t.steps.forEach((s) => (s.done = true));
  if (t.paid) return null;
  t.paid = true;
  book.stock[t.size]++;
  return t.size;
}
export function rollDay(book: Book, day = today()) {
  for (const t of [...book.tasks]) {
    if (!t.daily || t.date >= day) continue;
    if (!t.done) {
      t.date = day;
      continue;
    }
    t.daily = false;
    book.tasks.push({
      ...makeTask(t.title, { size: t.size, priority: t.priority, steps: t.steps.map((s) => s.title) }, day),
      title:t.title, original:t.original, daily: true,
    });
  }
}
export function spend(book: Book, size: Size) {
  if (book.stock[size] <= 0) return false;
  book.stock[size]--;
  book.fed++;
  return true;
}
