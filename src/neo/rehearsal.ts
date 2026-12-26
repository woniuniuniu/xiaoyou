import { fresh, makeTask, today } from './tasks.ts';

// Dates are relative to the take, including across a month or year boundary.
export function rehearsalBook() {
  return { ...fresh(), auto:false, stock:{big:2, small:3} };
}
export function rehearsalTasks() {
  function item(offset:number, title:string, steps:string[] = [], done=0) {
    const task = makeTask(title, {size:steps.length ? 'big' : 'small', priority:false, steps}, today(offset));
    task.steps.slice(0,done).forEach(step => step.done=true);
    return task;
  }
  return [
    item(1, '去图书馆做套六级真题', ['听力限时做一遍','做两篇仔细阅读','对答案，记下错词']),
    item(2, '给作品集挑几张照片'),
    item(3, '练习海报排版', ['找两张喜欢的海报','试试两种标题字体','导出一版看看']),
    item(0, '背 20 个六级单词'),
    item(0, '复习传播学', ['看完第三章笔记','整理五个名词解释','合上书默写一遍'],1),
    item(0, '晚上去跑步'),
    item(0, '剪完这周的 Vlog', ['挑出喜欢的镜头','剪好开头和转场','加字幕和音乐','导出后看一遍'],2),
  ];
}
