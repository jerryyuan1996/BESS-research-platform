// Reconstruct only the former navigation wrappers for the byte-for-byte
// pre-split tests. No historical links or card bodies are imported by the app.
// All live copy, economics, sources and data still have to match the original
// section digests. An accidentally reintroduced wrapper fails both checks.
import assert from 'node:assert/strict';
const previousMenu = {
  nem: intro => ({ t:'card', mt:false, title:['Institutional Investor Walkthrough — six questions, one decision path','机构投资人导览 — 六个问题，一条决策路径'],
        badges:['official'], live:false, blocks:[
        ...intro,
{ t:'walk', items:[
          ['01', ['Overview','总览'], ['What is the house view today?','当前总体判断是什么？'], 'home'],
          ['02', ['Market evolution','市场演进'], ['How did the NEM get to 9 GW of storage and a record-low revenue year at the same time?','NEM如何同时达到9GW储能装机与收入创新低？'], 'story'],
          ['03', ['Contracted revenue','合同化收入'], ['What does the Capacity Investment Scheme actually pay, and to whom?','容量投资计划究竟支付什么、支付给谁？'], 'capacity'],
          ['04', ['Asset design','资产设计'], ['Is 4h right, and what does the fourth hour actually earn?','4小时是否正确？第四小时究竟赚多少？'], 'duration'],
          ['05', ['Underwriting','项目承销'], ['Can the project connect, and what does the loss factor cost?','项目能否并网？损耗系数的代价是多少？'], 'grid'],
          ['06', ['Portfolio application','组合应用'], ['Which screened NEM opportunity passes the gates?','所筛选的NEM机会中哪一个能通过门槛？'], 'portfolio'],
        ] },
        { t:'why', text:['The six questions are sequenced so each one can veto the next. A market building storage faster than anywhere outside the US and China (02) is not the same as a revenue stack a lender will size against (03), a duration that pays for its own capex (04), a connection point whose loss factor and curtailment history you have actually read (05), or a specific opportunity worth committing capital to (06). In the NEM the veto usually falls at step 03 — the merchant case alone does not clear a lender\'s coverage test at current spreads, which is why the contracted layer decides the deal.',
          '六个问题按“逐级否决”排序：一个储能建设速度仅次于美国与中国的市场（02），不等于贷款人愿据以安排规模的收入结构（03），不等于能自行偿付造价的时长配置（04），不等于你确已查阅过损耗系数与限电历史的并网点（05），也不等于某个具体机会值得投入资本（06）。在NEM，否决通常发生在第03步 — 按当前价差，仅靠市场化收入无法通过贷款人的偿债覆盖检验，因此合同层决定交易成败。'],
          sig:['The veto usually falls at the contracted layer','否决通常发生在合同层'] },
      ] }),
  jp: intro => ({ t: 'card', mt: false, title: ['Institutional Investor Walkthrough — six questions, one decision path',
                                      '机构投资人导览 — 六个问题，一条决策路径'],
        badges: ['official'], live: false, blocks: [
        ...intro,
{ t: 'walk', items: [
          ['01', ['National architecture', '全国架构'], ['Which revenue markets can a Japanese BESS access?', '日本储能可进入哪些收入市场？'], 'capacity'],
          ['02', ['Regional economics', '区域经济性'], ['Is Tokyo, Kyushu or Hokkaido the better regime for this strategy?', '就该策略而言，东京、九州还是北海道更优？'], 'energy'],
          ['03', ['Revenue durability', '收入持久性'], ['Which cash flows are secured, auction-renewed or merchant?', '哪些现金流已锁定、属拍卖续约或纯市场化？'], 'capacity'],
          ['04', ['Asset design', '资产设计'], ['What duration matches each region?', '各区域适配何种时长？'], 'duration'],
          ['05', ['Execution', '执行'], ['Can the site charge, discharge, connect and reach COD?', '场址能否充电、放电、并网并如期投运？'], 'grid'],
          ['06', ['Portfolio decision', '组合决策'], ['Which project clears the fund gates?', '哪个项目能通过基金门槛？'], 'portfolio'],
        ] },
        { t: 'why', text: ['The order matters. Japan\'s national framework is genuinely attractive and is the same everywhere, so it cannot differentiate one project from another. Every question that can actually change an investment decision is regional or site-specific, which is why this dashboard is one national rulebook with three lenses rather than three dashboards.',
                           '顺序很重要。日本的全国框架确有吸引力，但各地一致，因而无法区分项目优劣。所有真正能改变投资决策的问题都是区域性或场址性的 — 这正是本看板采用“一套全国规则、三个区域视角”而非三个独立看板的原因。'],
          sig: ['National optionality does not differentiate', '全国可选性无法构成差异'] } ] }),
  gb: intro => ({ t:'card', mt:false, title:['Institutional Investor Walkthrough — six questions, one decision path','机构投资人导览 — 六个问题，一条决策路径'],
      badges:['official'], live:false, blocks:[
      ...intro,
{ t:'walk', items:[
        ['01', ['Overview','总览'], ['What is the house view today?','当前总体判断是什么？'], 'home'],
        ['02', ['Market evolution','市场演进'], ['Why did BESS become necessary — and what changed after entry?','为何储能成为必需？进入后发生了什么？'], 'story'],
        ['03', ['Revenue stack','收入结构'], ['Are CM, wholesale/BM and services durable at COD?','投运时容量、批发/平衡与系统服务是否可持续？'], 'capacity'],
        ['04', ['Asset design','资产设计'], ['What duration survives the next de-rating vintage?','什么时长能跨越下一折减系数版本？'], 'duration'],
        ['05', ['Underwriting','项目承销'], ['Can the project connect, finance and withstand downside?','项目能否并网、融资并承受下行情景？'], 'grid'],
        ['06', ['Portfolio application','组合应用'], ['Which screened GB opportunity actually passes the gates?','所筛选的英国机会中哪一个能通过门槛？'], 'portfolio'],
      ] },
      { t:'why', text:['The six questions are sequenced so each one can veto the next. A market that needs storage (02) is not the same as a revenue stack that survives to your COD (03), a design that stays economic under the next de-rating table (04), an asset that can actually connect and fund (05), or a specific opportunity worth committing capital to (06). Any single failure ends the case, so the decision is made in this order rather than on a blended score.',
        '六个问题按“逐级否决”排序：市场需要储能（02）不等于收入结构能延续至投运（03），不等于设计在下一版折减系数下仍然经济（04），不等于资产能真正并网并融资（05），也不等于某个具体机会值得投入资本（06）。任一环节不成立即终止，因此决策按此顺序作出，而非依赖综合评分。'],
        sig:['Sequential veto, not a scorecard','逐级否决，而非评分卡'] },
    ] }),
  ie: intro => ({ t:'card', mt:false, title:['Institutional Investor Walkthrough — six questions, one decision path','机构投资人导览 — 六个问题，一条决策路径'],
      badges:['official'], live:false, blocks:[
      ...intro,
{ t:'walk', items:[
        ['01', ['Overview','总览'], ['What is the house view today?','当前总体判断是什么？'], 'home'],
        ['02', ['Market evolution','市场演进'], ['Why did BESS become necessary — and what changed after entry?','为何储能成为必需？进入后发生了什么？'], 'story'],
        ['03', ['Revenue stack','收入结构'], ['Is capacity, wholesale and DS3/FASS durable at COD?','投运时容量、批发与DS3/FASS是否可持续？'], 'capacity'],
        ['04', ['Asset design','资产设计'], ['What duration clears the de-rating band and the LDES threshold?','什么时长能达到折减档位与长时储能门槛？'], 'duration'],
        ['05', ['Underwriting','项目承销'], ['Can the project connect, finance and withstand downside?','项目能否并网、融资并承受下行情景？'], 'grid'],
        ['06', ['Portfolio application','组合应用'], ['Which screened Irish opportunity actually passes the gates?','所筛选的爱尔兰机会中哪一个能通过门槛？'], 'portfolio'],
      ] },
      { t:'why', text:['The six questions are sequenced so each one can veto the next. A market that needs storage (02) is not the same as a revenue stack that survives FASS repricing to your COD (03), a design that clears the de-rating band (04), an asset that can actually connect with documented MEC and MIC (05), or a specific opportunity worth committing capital to (06). Any single failure ends the case, so the decision is made in this order rather than on a blended score.',
        '六个问题按“逐级否决”排序：市场需要储能（02）不等于收入结构能在FASS重新定价后延续至投运（03），不等于设计能达到折减档位（04），不等于资产能以书面MEC与MIC真正并网（05），也不等于某个具体机会值得投入资本（06）。任一环节不成立即终止，因此决策按此顺序作出，而非依赖综合评分。'],
        sig:['Sequential veto, not a scorecard','逐级否决，而非评分卡'] },
    ] }),
  pl: intro => ({ t:'card', mt:false, title:['Institutional Investor Walkthrough — six questions, one decision path','机构投资人导览 — 六个问题，一条决策路径'],
      badges:['verify'], live:false, blocks:[
      ...intro,
{ t:'walk', items:[
        ['01', ['Overview','总览'], ['What is the house view today?','当前总体判断是什么？'], 'home'],
        ['02', ['Market evolution','市场演进'], ['Why did BESS become necessary — and what changed after entry?','为何储能成为必需？进入后发生了什么？'], 'story'],
        ['03', ['Revenue stack','收入结构'], ['How much of the asset does the capacity contract actually pay for?','容量合同实际为资产的多少部分付费？'], 'capacity'],
        ['04', ['Asset design','资产设计'], ['What duration does the correction factor reward?','折减系数奖励何种时长？'], 'duration'],
        ['05', ['Underwriting','项目承销'], ['Can the project connect, certify and finance?','项目能否并网、通过认证并融资？'], 'grid'],
        ['06', ['Portfolio application','组合应用'], ['Which screened Polish opportunity passes the gates?','所筛选的波兰机会中哪一个能通过门槛？'], 'portfolio'],
      ] },
      { t:'proto', text:['Data status: the capacity-auction prices, correction factors and contracted volumes shown in this build are seed values badged "verify against current documents". They set the structure of the analysis correctly but must be replaced with the published results for the specific delivery year before any transaction use.',
        '数据状态：本版本所示容量拍卖价格、折减系数与签约容量均为标注“须以现行文件核验”的种子数值。其正确反映了分析结构，但任何交易用途前须以对应交付年度的官方公布结果替换。'] },
      { t:'why', text:['The six questions are sequenced so each one can veto the next. A market that needs storage (02) is not the same as a capacity contract that pays for enough of the asset (03), a duration the correction factor rewards (04), a project that can actually obtain connection conditions and certify (05), or a specific opportunity worth committing capital to (06). In Poland the veto usually falls at step 05, because connection refusals — not capital or policy — are what ration the market.',
        '六个问题按“逐级否决”排序：市场需要储能（02）不等于容量合同为资产足够部分付费（03），不等于折减系数所奖励的时长（04），不等于项目能真正取得并网条件并通过认证（05），也不等于某个具体机会值得投入资本（06）。在波兰，否决通常发生在第05步 — 因为配给市场的是并网拒批，而非资本或政策。'],
        sig:['The veto usually falls at connection','否决通常发生在并网环节'] },
    ] }),
  ro: intro => ({ t:'card', mt:false, title:['Institutional Investor Walkthrough — six questions, one decision path','机构投资人导览 — 六个问题，一条决策路径'],
      badges:['official'], live:false, blocks:[
      ...intro,
{ t:'walk', items:[
        ['01', ['Overview','总览'], ['What is the house view today?','当前总体判断是什么？'], 'home'],
        ['02', ['Market evolution','市场演进'], ['Why did BESS become necessary — and what changed after entry?','为何储能成为必需？进入后发生了什么？'], 'story'],
        ['03', ['Revenue stack','收入结构'], ['What actually pays, given there is no capacity market?','在没有容量市场的情况下，究竟靠什么获得报酬？'], 'capacity'],
        ['04', ['Asset design','资产设计'], ['Is 2h or 4h the right build for this price shape?','对当前价格形态而言，2小时还是4小时是正确配置？'], 'duration'],
        ['05', ['Underwriting','项目承销'], ['Can the project connect, qualify and finance?','项目能否并网、取得资格并融资？'], 'grid'],
        ['06', ['Portfolio application','组合应用'], ['Which screened Romanian opportunity passes the gates?','所筛选的罗马尼亚机会中哪一个能通过门槛？'], 'portfolio'],
      ] },
      { t:'why', text:['The six questions are sequenced so each one can veto the next. A market with wide spreads (02) is not the same as a revenue stack that a lender will size against (03), a design that suits the price shape (04), an asset that can actually connect and prequalify (05), or a specific opportunity worth committing capital to (06). In Romania the veto usually falls at step 05, which is why it must be tested before the model is built rather than after.',
        '六个问题按“逐级否决”排序：价差宽的市场（02）不等于贷款人愿据以安排规模的收入结构（03），不等于契合价格形态的设计（04），不等于能真正并网并取得预认证的资产（05），也不等于某个具体机会值得投入资本（06）。在罗马尼亚，否决通常发生在第05步 — 因此它必须在建模之前而非之后检验。'],
        sig:['The veto usually falls at connection','否决通常发生在并网环节'] },
    ] }),
};
const previousBridge = {
  nem: { t:'card', title:['Bridge to the detailed dashboard — the investor\'s question map','进入详细看板 — 投资人的问题地图'], badges:['calc'], blocks:[
        { t:'walk', items:[
          ['03', ['Capacity Investment Scheme','容量投资计划'], ['What does the Commonwealth actually underwrite?','联邦政府究竟承销什么？'], 'capacity'],
          ['04', ['Spot & Cap Contracts','现货与价格上限合约'], ['How much of the spread is executable?','价差中有多少可执行？'], 'energy'],
          ['05', ['FCAS','频率控制辅助服务'], ['Is there anything left in ancillary services?','辅助服务还剩下什么？'], 'services'],
          ['06', ['Storage Duration','储能时长'], ['What does the fourth hour actually earn?','第四小时究竟赚多少？'], 'duration'],
          ['07', ['Project Pipeline','项目管线'], ['Who else arrives in my COD year?','投运年度还有谁会到场？'], 'pipeline'],
          ['08', ['Grid, MLF & Congestion','并网、边际损耗与拥塞'], ['What does this connection point cost me every year?','这个并网点每年让我损失多少？'], 'grid'],
        ] },
      ] },
  gb: { t:'card', title:['Bridge to the detailed dashboard — the investor’s question map','进入详细看板 — 投资人的问题地图'], badges:['calc'], blocks:[
      { t:'walk', items:[
        ['03', ['Capacity Market','容量市场'], ['How much de-rated MW will actually be paid?','实际获得付费的折减MW有多少？'], 'capacity'],
        ['04', ['Wholesale & BM','批发与平衡'], ['What spread will actually be realised, not modelled?','实际可实现的价差是多少，而非模型值？'], 'energy'],
        ['05', ['System Services','系统服务'], ['How far can this line still fall?','这项收入还能下跌多少？'], 'services'],
        ['06', ['Duration & LDES','时长与长时储能'], ['Is the fourth hour worth its capex?','第4小时是否值其造价？'], 'duration'],
        ['07', ['Pipeline','项目管线'], ['Who else arrives in my COD year?','投运年度还有谁会到场？'], 'pipeline'],
        ['08', ['Grid Connection','并网'], ['Can this project actually energise on time?','项目能否按时送电？'], 'grid'],
      ] },
    ] },
  ie: { t:'card', title:['Bridge to the detailed dashboard — the investor’s question map','进入详细看板 — 投资人的问题地图'], badges:['calc'], blocks:[
      { t:'walk', items:[
        ['03', ['Capacity Mechanism','容量机制'], ['How much de-rated MW will actually be paid?','实际获得付费的折减MW有多少？'], 'capacity'],
        ['04', ['Wholesale & Balancing','批发与平衡'], ['How much of the published spread is executable?','公布价差中有多少可执行？'], 'energy'],
        ['05', ['DS3, FASS & DASSA','DS3、FASS与DASSA'], ['How far can this line still fall?','这项收入还能下跌多少？'], 'services'],
        ['06', ['Duration & LDES','时长与长时储能'], ['Is the fourth hour worth its capex?','第4小时是否值其造价？'], 'duration'],
        ['07', ['Pipeline','项目管线'], ['Who else arrives in my COD year?','投运年度还有谁会到场？'], 'pipeline'],
        ['08', ['Grid & Connection','并网'], ['Does the project have MEC and MIC in an executed agreement?','项目是否在已签协议中载明MEC与MIC？'], 'grid'],
      ] },
    ] },
  pl: { t:'card', title:['Bridge to the detailed dashboard — the investor’s question map','进入详细看板 — 投资人的问题地图'], badges:['calc'], blocks:[
      { t:'walk', items:[
        ['03', ['Capacity Market','容量市场'], ['How much of the asset does the contract pay for?','合同为资产的多少部分付费？'], 'capacity'],
        ['04', ['Wholesale & Intraday','批发与日内'], ['How much of the spread is executable?','价差中有多少可执行？'], 'energy'],
        ['05', ['Balancing & Reserves','平衡与备用'], ['Is post-reform data being used?','是否采用了改革后的数据？'], 'services'],
        ['06', ['Storage Duration','储能时长'], ['Does the design meet the obligation, not just the factor?','设计是否满足义务，而不仅是系数？'], 'duration'],
        ['07', ['Pipeline','项目管线'], ['Who else arrives in my COD year?','投运年度还有谁会到场？'], 'pipeline'],
        ['08', ['Grid & Connection','并网'], ['Can the project connect and certify at all?','项目能否并网并通过认证？'], 'grid'],
      ] },
    ] },
  ro: { t:'card', title:['Bridge to the detailed dashboard — the investor’s question map','进入详细看板 — 投资人的问题地图'], badges:['calc'], blocks:[
      { t:'walk', items:[
        ['03', ['Support & Adequacy','支持机制与充裕度'], ['What does the state actually pay for?','国家究竟为什么付费？'], 'capacity'],
        ['04', ['Wholesale & Intraday','批发与日内'], ['How much of the spread is executable?','价差中有多少可执行？'], 'energy'],
        ['05', ['Balancing & Reserves','平衡与备用'], ['What evidence tier has this project reached?','该项目达到了哪一证据层级？'], 'services'],
        ['06', ['Storage Duration','储能时长'], ['Is 2h or 4h right for this price shape?','对当前价格形态，2小时还是4小时正确？'], 'duration'],
        ['07', ['Pipeline','项目管线'], ['Who else arrives in my COD year?','投运年度还有谁会到场？'], 'pipeline'],
        ['08', ['Grid & Permitting','并网与许可'], ['Is there an ATR and an executed connection agreement?','是否具备ATR及已签并网合同？'], 'grid'],
      ] },
    ] },
};

export function restoreMenu(sections,id){
 if(!Object.hasOwn(previousMenu,id))return sections;
 const blocks=sections.home.blocks.slice();
 const at=blocks.findIndex(b=>b.t==='band-story');
 assert.ok(at>=0,id+' has a current outlook without the retired walkthrough');
 const intro=blocks.splice(at,id==='jp'?1:2);
 if(id!=='jp')assert.equal(intro[1].t,'p');
 blocks.splice(at,0,previousMenu[id](intro));
 assert.equal(sections.benchmark,undefined);
 const story=previousBridge[id]?{...sections.story,blocks:[...sections.story.blocks,previousBridge[id]]}:sections.story;
 return {...sections,home:{...sections.home,blocks},story};
}
