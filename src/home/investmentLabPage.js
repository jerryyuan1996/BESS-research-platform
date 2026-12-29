import { resourcePage, link } from '../experience/chrome.js';
import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { comparableMarkets } from '../markets/registry.js';
import { positions } from '../experience/orbitPositions.js';
import { homeState, labMarket } from './state.js';
import { renderInvestmentLab } from './investmentLab.js';
import { renderCycleSensitivity } from './cycleSensitivity.js';

const T = {
  title:['Acquisition price and return target', '收购价格与目标回报'],
  sub:[
    'Enter a seller’s price to test the return. Leave it blank to solve for a maximum price at your hurdle. Match the stage, revenue terms and holding period before comparing with the fund brief.',
    '输入卖方报价看回报，留空则按目标回报倒推最高买价。与简报对照前，先统一收购阶段、收入条款和持有期限。',
  ],
  footer:[
    'The acquisition ceiling and its return target use the same project inputs. Operating acquisitions are valued for long-term ownership.',
    '收购上限及对应目标回报使用同一组项目资料；运营资产按长期持有测算。',
  ],
};

function backButton(){
  return link('/briefing', ['← Investment brief', '← 返回投资简报'], 'ix-text-link');
}

export function renderInvestmentLabPage(app){
  const list = comparableMarkets();
  const main = resourcePage(app, {
    page: 'investmentLab', className: 'investment-lab-page',
    title: T.title, sub: T.sub, kicker: ['Scenario workspace', '情景工作区'],
  });
  const market=labMarket(list)?.manifest;
  const center=positions[market?.id];
  if(center){
    const intro=main.querySelector('.ix-secondary-intro');
    intro.style.setProperty('--acq-lon',((center.lon+180)/360*100).toFixed(3)+'%');
    intro.style.setProperty('--acq-lat',((90-center.lat)/180*100).toFixed(3)+'%');
    intro.append(link('/?orbit='+market.id,[market.name[0]+' · View grid ↗',market.name[1]+' · 查看电网 ↗'],'ix-text-link'));
  }
  main.append(backButton());
  renderInvestmentLab(main, list, homeState.exitYear);
  main.append(renderCycleSensitivity(list));
  if(location.hash==='#cycle-sensitivity')requestAnimationFrame(()=>main.querySelector('#cycle-sensitivity')?.scrollIntoView());
  main.append(h('p', { class: 'cap ix-resource-note' }, L(T.footer)));
}
