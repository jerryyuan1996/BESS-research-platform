import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { app, setLens } from '../app/state.js';
import { navigate } from '../app/router.js';
import { markets } from '../markets/registry.js';
import { siteHeader, siteFooter, link, eyebrow } from './chrome.js';
import { LENSES, PERSPECTIVE_INTRO } from './investorLabels.js';
import { INVESTMENT_LOGICS } from '../marketOutlook/framework.js';
import './landing.css';

function investorEntry() {
  let selected = Object.hasOwn(LENSES, app.lens) ? app.lens : 'infraFund';
  const enter = h('button', { type: 'submit', class: 'ix-button landing-enter' });
  const updateLabel = () => { enter.textContent = L(['Open brief · ', '进入简报 · ']) + L(LENSES[selected]); };
  updateLabel();
  const choices = h('fieldset', {}, h('legend', {}, L(['Choose an investor perspective', '选择投资视角'])));
  const grid = h('div', { class: 'landing-investor-grid' });
  for (const [id, title] of Object.entries(LENSES)) {
    const input = h('input', {
      type: 'radio', name: 'investor', value: id, 'data-investor-choice': id,
      onchange: () => { selected = id; setLens(id); updateLabel(); },
    });
    input.checked = selected === id;
    grid.append(h('label', { class: 'landing-investor-option' }, input,
      h('span', {}, h('strong', {}, L(title)), h('small', {}, L(PERSPECTIVE_INTRO[id].focus)))));
  }
  choices.append(grid);
  return h('form', { class: 'landing-investors', id: 'investor-perspectives', onsubmit: event => {
    event.preventDefault();
    setLens(selected);
    navigate('/briefing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  } }, choices, enter);
}

function illustration(logic) {
  const diagram = h('span', { class: 'framework-diagram' });
  logic.steps.forEach((step, index) => {
    if (index) diagram.append(h('span', { class: 'framework-operator' }, logic.signs[index - 1]));
    diagram.append(h('span', { class: 'framework-step' }, L(step)));
  });
  return h('span', { class: 'framework-visual' },
    logic.example ? h('small', { class: 'framework-example' }, L(['Example', '计算示例'])) : null, diagram);
}

function frameworkQuestion(logic, index) {
  const detail = h('details', { class: 'landing-logic', 'data-logic': logic.id, id: 'framework-' + logic.id },
    h('summary', {},
      h('span', { class: 'framework-question' }, h('span', { class: 'framework-id' }, logic.id), h('strong', {}, L(logic.title))),
      illustration(logic), h('span', { class: 'framework-toggle', 'aria-hidden': 'true' }, '+')),
    h('div', { class: 'framework-body' }, h('p', {}, L(logic.explanation)),
      h('dl', {}, h('dt', {}, L(['What to compare', '看哪些数'])), h('dd', {}, L(logic.indicators)),
        h('dt', {}, L(['How to use it', '怎么判断'])), h('dd', {}, L(logic.decision))),
      link('/data?logic=' + logic.id + '#market-conclusions',
        ['See how the markets compare', '查看各市场对这个问题的结论'], 'ix-text-link')));
  detail.open = index === 0;
  return detail;
}

export function renderLanding(container) {
  container.classList.add('ix-app');
  const main = h('main', { id: 'ix-main', class: 'ix-container landing', tabindex: -1 },
    h('section', { class: 'landing-hero' },
      h('div', { class: 'landing-hero-copy' }, eyebrow(['BATTERY STORAGE INVESTMENT RESEARCH', '电池储能投资研究']),
        h('h1', {}, L(['Which storage markets\nare worth a closer look?', '哪些储能市场\n值得看项目？'])),
        h('p', { class: 'landing-lead' }, L([
          `Compare ${markets.length} markets, from the service a battery sells to the cash its owner keeps. Open a brief for your investor perspective, or compare the markets one question at a time.`,
          `从电池卖什么服务，到业主能留下多少钱，用七个问题比较 ${markets.length} 个市场。选一个投资视角进入简报，也可以按问题直接比较市场。`])),
        h('div', { class: 'ix-actions' }, link('#investment-logics', ['Explore the seven questions', '图解七个投资问题'], 'ix-text-link'),
          link('/data#market-conclusions', ['Compare market conclusions', '比较各市场结论'], 'ix-text-link'))),
      investorEntry()),
    h('section', { id: 'investment-logics', class: 'landing-framework' },
      h('h2', {}, h('span', {}, L(['Seven questions', '给项目估值前，'])), L([' ', '']),
        h('span', {}, L(['before you price a project', '先问七个问题']))),
      h('p', { class: 'framework-intro' }, L(['Select a question for the calculation, indicators and market conclusions.', '点开问题，看怎么判断，也可直接对照各市场的答案。'])),
      h('div', { class: 'landing-logic-list' }, INVESTMENT_LOGICS.map(frameworkQuestion))));
  container.replaceChildren(siteHeader('home'), main, siteFooter());
  const hash = window.location.hash;
  if (['#investment-logics', '#investor-perspectives'].includes(hash)) requestAnimationFrame(() => {
    if (main.isConnected && window.location.hash === hash) main.querySelector(hash)?.scrollIntoView({ block: 'start' });
  });
}
