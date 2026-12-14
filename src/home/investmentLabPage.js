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
    'Choose the market and revenue contract. Enter an asking price to test the return, or leave it blank to see the price ceiling.',
    '选择市场和收入方案。输入卖方报价可测算回报，留空则查看基金能接受的最高买价。',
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
