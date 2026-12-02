import CURRENT_MARKET_OUTLOOK from '../../marketOutlook/data/caiso.js';
import {researchHistory} from './history.js';
/* ---------------------------------------------------------------------------
   CAISO — section specs for the shared block engine.

   The reference asset earns a bilateral capacity payment on its qualified MW.
   Duration can also matter for hourly reliability obligations. From 2027,
   CPUC D.26-07-008 recognizes charging flexibility for eligible long-duration
   storage in the buyer's portfolio. Contract payments are privately negotiated.

   Content is deliberately tighter than GB's. Every tab is complete and sourced;
   none is padded. The `data` tab lists all six coverage gaps.
   --------------------------------------------------------------------------- */
import { gridMapById } from '../gridMapRegistry.js';
import { congestionFor } from '../congestionRegistry.js';

/** @param {object} api  supplied by src/markets/_shared/engine.js */
export function buildSections(api){
  const { h, L, MKT, M, SRC, state, fmtN, fmt1, fmtC, fmtCk, fmtCM, fmtPct,
          liveScore, dilutionAt } = api;

const SEC_B = {};
function SECTIONS(){
  const o = {};
  Object.keys(SEC_B).forEach(k => Object.defineProperty(o, k, { get: () => SEC_B[k](), enumerable: true }));
  return o;
}
const O = M.official;
const longDurationSource = {
  t: 'src',
  src: SRC.ra2026,
  use: ['CPUC D.26-07-008, orders 9 and 10, charging sufficiency for qualifying long-duration storage from 2027',
    'CPUC第D.26-07-008号决定第9、10项命令，自2027年起合格长时储能的充电充足性规则'],
};
const deliverabilitySource = {
  t: 'src',
  src: { ...SRC.summer, file: 'CAISO — 2026 Summer Loads and Resources Assessment, Technical Appendix', date: '4 May 2026', cy: 'Resource deliverability status, footnote 5', url: 'https://www.caiso.com/documents/2026-summer-loads-and-resources-assessment-technical-appendix.pdf#page=5' },
  use: ['Full, partial, interim and energy-only delivery rights', '全额、部分、临时和仅电量的送出资格'],
};
const kMW = v => fmtCk(v);
const perKW = v => fmtC(v) + '/kW-mo';

// ============================== OVERVIEW ==============================
SEC_B.home = function (){
  return {
  head: ['CAISO — a capacity contract with a trading option attached',
         'CAISO — 一份附带交易期权的容量合约'],
  cap: ['The four-hour reference earns most of its revenue through a bilateral capacity contract. The buyer’s hourly requirements also matter when pricing longer-duration storage.',
        '四小时参考项目的收入主要来自双边容量合同。评估更长时长的项目时，还需要了解买方逐小时的履约需求。'],
  blocks: [
    { t: 'band-story', b: ['Core storyline', '核心叙事'], text: CURRENT_MARKET_OUTLOOK.summary, outlook: CURRENT_MARKET_OUTLOOK },
    { t:'warn', text:M.seedWarn },
    { t:'card', mt:false, title:['Position at a glance','总体判断'], badges:['calc','illus'], live:false, blocks:[
      { t:'kpis', items:[
        { l:['Target COD window','目标投运窗口'], v:M.overall.codWindow },
        { l:['Resource Adequacy benchmark','容量充裕度基准'], v:perKW(O.raPerKWMonth),
          d:['H1 2025, up more than ' + O.raYoYPct + '% year on year', '2025年上半年，同比上涨逾' + O.raYoYPct + '%'], b:['tp'] },
        { l:['Merchant, same period','同期市场化收入'], v:perKW(O.merchPerKWMonth2025),
          d:['energy and ancillary combined — a third of the RA line','电能量与辅助服务合计 — 约为容量充裕度收入的三分之一'], b:['tp'] },
        { l:['Additional RA payment in the reference case','参考项目的额外容量费'], v:'$0',
          d:['The reference contract keeps paid MW fixed above four hours. Actual prices depend on the contract.','参考合同在四小时以上维持相同付费MW。项目实际价格取决于签约条款。'], b:['calc'] },
        { l:['Interconnection queue','并网排队'], v:O.queueTotalGW + '<small> GW</small>',
          d:['batteries about ' + O.queueBatterySharePct + '% of it, against a fleet near ' + O.fleet2026GW + ' GW',
             '其中储能约占' + O.queueBatterySharePct + '%，而在运机组规模接近' + O.fleet2026GW + 'GW'], cls:'down', b:['tp'] },
      ] },
      { t:'ic', b:['House view: ','本方观点：'], text:M.overall.rationale },
      longDurationSource,
    ] },

    { t:'card', title:['Where the revenue actually comes from','收入的真实来源'], badges:['tp'], blocks:[
      { t:'bar', cfg:{ dataset: M, xs:M.stackLabels, bw:72, yfmt:v => '$' + v, labels:true, h:230,
        series:[{ name:['$/kW-month','$/kW-月'], color:'var(--s12)', vals:M.stackSeries }] } },
      { t:'cap', text:['Resource Adequacy against merchant, on the same axis. This is the chart that separates CAISO from both its US neighbours: in PJM the capacity payment is large but lasts one delivery year, in ERCOT there is none at all, and here it is most of the income and runs for the length of a negotiated contract.',
                       '容量充裕度与市场化收入置于同一坐标轴对比。正是本图将CAISO与其两个美国邻近市场区分开来：在PJM，容量收入虽高但仅持续一个实需年度；在ERCOT完全没有容量收入；而在此处，它构成收入的主体，并按协商合约的期限持续。'] },
      { t:'why', text:['Read this alongside the entry grades. CAISO is not the easiest market on this platform to act in, and the reason is not the revenue — it is that ' + O.queueTotalGW + ' GW sits in the interconnection queue with batteries about ' + O.queueBatterySharePct + '% of it, and interconnection has overtaken technology cost as the binding constraint on getting anything built. A market can have the best contracted revenue in its country and still be hard to enter, and this one does.',
        '请将本图与进入维度的评级对照来看。CAISO并非本平台最容易进入的市场，其原因不在收入 — 而在于并网排队量达' + O.queueTotalGW + 'GW、其中储能约占' + O.queueBatterySharePct + '%，且并网已取代技术成本成为项目能否建成的约束性瓶颈。一个市场可以拥有全国最优的合同化收入，同时仍然难以进入，而此处正是如此。'],
        sig:['Best contracted revenue in the country, hardest queue to clear','全国最优的合同化收入，最难通过的排队'] },
      { t:'src', src:SRC.raBench, use:['The RA price benchmark','容量充裕度价格基准'] },
      { t:'src', src:SRC.merchBench, use:['The merchant benchmark it sits above','其上方对应的市场化收入基准'] },
    ] },

    { t:'card', title:['The four facts that decide a CAISO case','决定CAISO投资逻辑的四个事实'], badges:['official'], blocks:[
      { t:'table', head:[['Fact','事实'],['Evidence','证据'],['What it does to the case','对投资逻辑的影响']], rows:[
        [{b:['The contract is most of the revenue','合同化收入构成收入主体']},
         [perKW(O.raPerKWMonth) + ' RA against ' + perKW(O.merchPerKWMonth2025) + ' merchant, H1 2025',
          '2025年上半年，容量充裕度' + perKW(O.raPerKWMonth) + '，市场化收入' + perKW(O.merchPerKWMonth2025)],
         ['Underwrite the counterparty and the tenor. The spread is the small part.','应承销交易对手与合约期限。价差只是较小的部分。']],
        [{b:['There is no clearing price','不存在出清价格']},
         ['RA is negotiated bilaterally; reported range ' + perKW(O.raRangeLo) + ' to ' + perKW(O.raRangeHi) + ' in unconstrained areas',
          '容量充裕度采取双边协商；非受限区域已报告区间为' + perKW(O.raRangeLo) + '至' + perKW(O.raRangeHi)],
         ['The widest contracted band on this platform, and structurally so.','本平台最宽的合同化区间，且属结构性原因。']],
        [{b:['Contract MW and duration','合同MW与储能时长']},
         ['The short-duration case uses ' + O.nqcTestHours + ' hours of sustained output. A separate hourly rule applies to eligible storage of at least eight hours from 2027.',
          '短时项目按' + O.nqcTestHours + '小时持续出力测算。自2027年起，至少八小时的合格储能另有逐时申报规则。'],
         ['Test the buyer’s hourly shortfall and the price offered for longer delivery.','核对买方缺电的具体时段，以及它愿意为延长交付支付的价格。']],
        [{b:['Deliverable capacity','可交付容量']},
         ['CAISO assigns zero qualifying MW to energy-only projects. Partial and interim rights may support a positive amount.','仅电量接入的项目认可容量为零。部分或临时送出权也可能获得正的认可MW。'],
         ['Check the MW in the current deliverability award and qualifying-capacity list.','核对现行送出资格及净合格容量名录中的实际MW。']],
      ] },
      { t:'why', text:["CAISO buyers negotiate a price for the capacity they can count at a specific location and time. A PJM auction publishes its clearing price, but a project there must also qualify, commit and deliver. In both markets, use the site’s accepted MW and binding payment terms to estimate cash.", "CAISO买方按具体位置和时段可认可的容量议价。PJM公布拍卖出清价，项目同样需要取得容量认定、获接纳并履约。两个市场都须用项目实际成交MW和有效付款条款测算现金。"],
        sig:["Check price and eligible MW", "核对价格与认可MW"] },
      deliverabilitySource,
    ] },
  ] };
};

// ============================== MARKET STORY ==============================
SEC_B.story = function (){
  return {
  head: researchHistory(api).head,
  cap: researchHistory(api).cap,
  blocks: [
    researchHistory(api).cards[0],
    { t:'card', title:['What changes next, and when','下一步变化及其时点'], badges:['official','forecast'], blocks:[
      { t:'ladder', items:[
        { n:['2027 — the next RA compliance year under Slice of Day','2027年 — 分时段机制下的下一个容量充裕度合规年度'],
          d:['Whether RA prices hold as the fleet passes ' + O.fleet2026GW + ' GW is the single most important question for this market, and the answer will be a set of bilateral contracts rather than a published number.',
             '在机组规模突破' + O.fleet2026GW + 'GW后容量充裕度价格能否维持，是本市场最重要的问题；而答案将体现为一系列双边合约，而非某个公开数字。'] },
        { n:['2030–2032 — the COD window on this dashboard','2030–2032年 — 本看板的投运窗口'],
          d:['The latest window on the platform, and the queue is why. A project entering the CAISO queue now is underwriting a market it will reach at the end of the decade.',
             '这是本平台最晚的投运窗口，而排队正是其成因。现在进入CAISO排队的项目，所承销的是其将在本十年末才能进入的市场。'] },
        { n:['Ongoing — interconnection reform','持续进行 — 并网改革'],
          d:['No completion date. This is the only relief item on this market\'s register with no year attached, and it is the binding one.',
             '没有完成日期。这是本市场登记表中唯一没有年份的缓解事项，同时也是起约束作用的那一项。'] },
      ] },
      { t:'why', text:['CPUC decision D.26-07-008 changes storage qualifying capacity for foldback from the 2027 RA year, with unit-specific UCAP from 2028. It sends the four-hour eligibility requirement to a later track and provides separate slice-of-day treatment for storage of at least eight hours from 2027. Verify the asset’s sellable MW and contract obligations as well as its connection rights.',
        'CPUC第D.26-07-008号决定自2027容量充裕度年度起按出力回落调整储能合格容量，并自2028年起采用机组专项UCAP。四小时资格要求留待后续阶段处理；自2027年起，至少八小时的储能另有分时段处理规则。须同时核实资产可出售MW、合同义务和接入权利。'],
        sig:['Accreditation and access both require review','核证与准入均须复核'] },
      longDurationSource,
    ] },
  ] };
};

// ============================== RESOURCE ADEQUACY ==============================
SEC_B.capacity = function (){
  return {
  head: ['Resource Adequacy & Slice of Day — most of the revenue, none of it cleared',
         '容量充裕度与分时段机制 — 收入的主体，却无任何集中出清'],
  cap: ['CAISO publishes the framework in full and the price not at all, because Resource Adequacy is negotiated between a generator and a load-serving entity rather than cleared in an auction.',
        'CAISO完整公布制度框架，却完全不公布价格 — 因为容量充裕度由发电方与负荷服务实体协商确定，而非通过拍卖集中出清。'],
  blocks: [
    { t:'card', mt:false, title:['The contracted line','合同化收入项'], badges:['tp','official'], blocks:[
      { t:'kpis', items:[
        { l:['RA benchmark, ' + O.raPeriod, '容量充裕度基准，' + O.raPeriod], v:perKW(O.raPerKWMonth),
          d:['up more than ' + O.raYoYPct + '% year on year; ' + kMW(O.raPerMWYr) + '/MW/yr annualised',
             '同比上涨逾' + O.raYoYPct + '%；年化每MW每年' + kMW(O.raPerMWYr)], b:['tp'] },
        { l:['Reported range, unconstrained areas','非受限区域已报告区间'], v:perKW(O.raRangeLo) + '–' + perKW(O.raRangeHi),
          d:['the model band; top earners have reached ' + perKW(O.raTopEarner),'即模型区间；高者曾达' + perKW(O.raTopEarner)], b:['tp'] },
        { l:['Contract tenor, seed','合约期限，种子值'], v:O.raTenorSeed + '<small> yr</small>',
          d:['band ' + O.raTenorLo + '–' + O.raTenorHi + '; longest publicly named is ' + O.ormatTenor + ' years',
             '区间' + O.raTenorLo + '–' + O.raTenorHi + '年；已具名公开的最长期限为' + O.ormatTenor + '年'], b:['tp'] },
        { l:['NQC test duration','净合格容量测试时长'], v:O.nqcTestHours + '<small> h</small>',
          d:['continuous discharge at the qualifying capacity','按认可功率持续不间断放电'], b:['official'] },
        { l:['Published clearing price','已公布的出清价格'], v:L(['None — RA is bilateral','无 — 容量充裕度为双边协商']),
          d:['no auction exists to clear one','不存在可供出清的拍卖机制'], b:['verify'] },
        { l:['CPUC observations above ' + perKW(100), 'CPUC记录的高于' + perKW(100) + '的情形'], v:String(O.raAbove100Count),
          d:['between ' + O.raAbove100Period + '; excluded from the band as unrepresentative',
             '发生于' + O.raAbove100Period + '；因不具代表性而排除于区间之外'], b:['tp'] },
      ] },
      { t:'bar', cfg:{ dataset: M, xs:M.raLabels, bw:56, yfmt:v => '$' + v, labels:true, h:230,
        series:[{ name:['RA price, $/kW-month','容量充裕度价格，$/kW-月'], color:'var(--s12)', vals:M.raSeries }] } },
      { t:'cap', text:['The dispersion is the finding. A benchmark of ' + perKW(O.raPerKWMonth) + ' sits inside a reported range that runs from ' + perKW(O.raRangeLo) + ' to ' + perKW(O.raRangeHi) + ', with top earners at ' + perKW(O.raTopEarner) + ' — a threefold spread between the ordinary ends and more than sevenfold to the top.',
                       '离散度本身即是结论。' + perKW(O.raPerKWMonth) + '的基准值处于' + perKW(O.raRangeLo) + '至' + perKW(O.raRangeHi) + '的已报告区间之内，而高者达' + perKW(O.raTopEarner) + ' — 常规两端相差三倍，至最高值相差逾七倍。'] },
      { t:'why', text:['This is the widest contracted band on the platform and it is wide for a structural reason rather than a lack of evidence. Every other capacity mechanism here clears centrally: PJM posts one price for the whole RTO, Poland runs an auction, Italy runs an auction. CAISO does not clear at all — a project negotiates with a load-serving entity, and what it achieves depends on its local capacity area, its deliverability status and its counterparty\'s position. So the number a reader should take from this page is not the benchmark. It is the range, and the knowledge that where a specific project lands inside it is a commercial outcome rather than a market observation.',
        '这是本平台最宽的合同化区间，其宽度源于结构性原因而非证据不足。此处其他每一种容量机制都采用集中出清：PJM为整个RTO公布单一价格，波兰采用拍卖，意大利采用拍卖。而CAISO完全不作出清 — 项目须与负荷服务实体协商，其所能达成的水平取决于所在本地容量区、可交付性状态及交易对手的处境。因此读者应从本页取用的并非基准值，而是该区间 — 以及这样一个认识：特定项目最终落在区间何处，是商业谈判的结果而非市场观测值。'],
        sig:['The number to take is the range, not the benchmark','应取用的是区间，而非基准值'] },
      { t:'src', src:SRC.raBench, use:['The benchmark and its year-on-year move','基准值及其同比变动'] },
      { t:'src', src:SRC.raRange, use:['The reported dispersion','已报告的离散区间'] },
      { t:'src', src:SRC.raPriceGap, use:['Why no project-specific price exists','为何不存在项目专属价格'] },
    ] },

    { t:'card', title:['Slice of Day, and the four-hour test','分时段机制与四小时测试'], badges:['official'], blocks:[
      { t:'table', head:[['Rule','规则'],['What it does','其作用'],['What it means for this asset','对该资产的含义']], rows:[
        [{b:['Slice of Day','分时段机制']},
         ['RA obligations redefined across ' + O.sodSlices + ' hourly slices from ' + O.sodFromYear, '自' + O.sodFromYear + '年起，容量充裕度义务按' + O.sodSlices + '个小时时段重新定义'],
         ['Credit follows when the asset can actually deliver, not merely that it exists.','信用按资产实际可供电的时段计入，而非仅因其存在即予计入。']],
        [{b:['Storage excess-capacity test','储能富余容量测试']},
         ['Portfolios must hold surplus energy to charge storage over the critical net-peak hours, allowing for efficiency losses','投资组合须持有富余电量，以在关键净峰时段为储能充电，并计入效率损失'],
         ['A battery cannot be counted on unless the system can also fill it.','若系统无法为其充电，该储能即不可计入。']],
        [{b:['Four-hour storage capacity test','四小时储能容量测试']},
         ['A battery must sustain its qualifying output for ' + O.nqcTestHours + ' hours. Grid deliverability can further limit the NQC.',
          '电池须按认可功率连续供电' + O.nqcTestHours + '小时，电网送出能力还可能进一步限制净合格容量。'],
         ['Check the facility’s MW, connection rights and contract.','核实项目认可MW、接入权与合同。']],
        [{b:['Long-duration charging sufficiency from 2027','2027年起的长时储能充电充足性']},
         ['At least eight continuous hours at maximum output qualifies for a forward charging period that varies with duration.',
          '按最大功率连续放电至少八小时的储能，可按实际时长适用相应的前向充电周期。'],
         ['A buyer can count this flexibility across its 24-hour portfolio. The parties negotiate the price.','买方可在全天24小时组合申报中计入这种灵活性，具体价格由双方协商。']],
      ] },
      { t:'why', text:['A four-hour project and an eight-hour project may offer the same rated MW but meet different hourly needs. Ask which hours the buyer must cover, whether the asset can recharge and how the contract pays for availability.',
        '四小时和八小时项目可能拥有相同额定MW，但可覆盖的时段不同。应核实买方需要覆盖哪些时段、资产何时能回充，以及合同如何为可用容量付费。'],
        sig:['Test the delivery hours in the contract','核实合同要求的交付时段'] },
      longDurationSource,
      { t:'src', src:SRC.sod, use:['The Slice of Day framework and the excess-capacity test','分时段框架与富余容量测试'] },
      { t:'src', src:SRC.nqc, use:['The NQC values and the four-hour basis','净合格容量数值与四小时基准'] },
    ] },
  ] };
};

// ============================== NODAL ENERGY ==============================
SEC_B.energy = function (){
  return {
  head: ['Nodal Energy & the Midday Trough — the smaller half, and the durable one',
         '节点电能量与午间低谷 — 较小的一半，也是更持久的一半'],
  cap: ['California manufactured the deepest midday trough in the developed world. It is a policy artefact rather than a weather one, which is why it does not go away.',
        '加州创造了发达世界最深的午间低谷。它是政策的产物而非天气的产物，因此不会消失。'],
  blocks: [
    { t:'card', mt:false, title:['The merchant benchmark, month by month','市场化收入基准，逐月数据'], badges:['tp'], blocks:[
      { t:'bar', cfg:{ dataset: M, xs:M.merchLabels, bw:56, yfmt:v => '$' + v, labels:true, h:220,
        series:[{ name:['Merchant revenue, $/kW-month','市场化收入，$/kW-月'], color:'var(--s12)', vals:M.merchSeries }] } },
      { t:'cap', text:['Energy arbitrage and ancillary services combined — the benchmark is published as one figure and no decomposition was located. December 2025 was a record low; June 2026 at ' + perKW(O.merchJun26) + ' was ' + O.merchJun26YoYPct + '% below the same month a year earlier.',
                       '电能量套利与辅助服务合计 — 该基准以单一数值公布，未找到相应拆解。2025年12月创历史新低；2026年6月为' + perKW(O.merchJun26) + '，较上年同月低' + O.merchJun26YoYPct + '%。'] },
      { t:'why', text:['Compare the vertical scale here with the Resource Adequacy chart on the overview tab and the CAISO case states itself. The whole merchant band on this page — from ' + perKW(O.merchJan26) + ' to ' + perKW(O.merchOct25) + ' — is smaller than the gap between the low and high ends of the reported RA range. An investor who spends their diligence on the spread and takes the RA benchmark as given has allocated their attention exactly backwards.',
        '将本页的纵轴刻度与总览页的容量充裕度图表对照，CAISO的投资逻辑便不言自明。本页整个市场化收入区间 — 自' + perKW(O.merchJan26) + '至' + perKW(O.merchOct25) + ' — 都小于已报告容量充裕度区间高低两端之间的差距。若投资人将尽职调查的精力用于价差、而将容量充裕度基准视为既定，那么其注意力分配恰恰是反的。'],
        sig:['The whole merchant band is smaller than the RA uncertainty','整个市场化收入区间小于容量充裕度的不确定性'] },
      { t:'src', src:SRC.merchBench, use:['The monthly merchant benchmark','逐月市场化收入基准'] },
      { t:'src', src:SRC.splitGap, use:['Why the energy/ancillary split is estimated','电能量与辅助服务拆分为何属估算'] },
    ] },

    { t:'card', title:['The residual nobody explains','无人解释的残差'], badges:['verify'], blocks:[
      { t:'kpis', items:[
        { l:['Published full stack with RA, 2025','2025年含容量充裕度的全口径收入'], v:perKW(O.fullStackPerKWMonth),
          d:['reported for a battery with an RA contract in place','针对已签有容量充裕度合约的储能所报告'], b:['tp'] },
        { l:['RA benchmark','容量充裕度基准'], v:perKW(O.raPerKWMonth), d:['H1 2025','2025年上半年'], b:['tp'] },
        { l:['Observed merchant','已观测市场化收入'], v:perKW(O.merchPerKWMonth2025), d:['CY2025','2025日历年'], b:['tp'] },
        { l:['Unexplained residual','无法解释的残差'], v:'≈' + perKW(O.fullStackResidual),
          d:['not allocated to either leg in this model','本模型未将其分摊至任一收入项'], cls:'down', b:['verify'] },
      ] },
      { t:'why', text:['Three published figures that do not add up, from the same publisher and the same period. This dashboard records the gap rather than closing it, because there are at least three explanations — a higher RA level inside the full-stack sample, a revenue stream neither benchmark captures, or a different fleet basis between the two series — and nothing found distinguishes them. Assigning roughly ' + perKW(O.fullStackResidual) + ' to either leg would move the modelled return by more than most of the assumptions on this page, on no evidence at all.',
        '来自同一发布方、同一时期的三个公开数字无法相互调和。本看板记录该缺口而不予弥合，因为至少存在三种解释 — 全口径样本中容量充裕度水平更高、存在两项基准均未涵盖的收入来源，或两组序列的机组口径不同 — 且所找到的资料无法在其间作出区分。若将约' + perKW(O.fullStackResidual) + '归入任一收入项，其对建模回报的影响将超过本页多数假设，而这毫无证据支撑。'],
        sig:['Three published figures that do not add up','三个无法相互调和的公开数字'] },
      { t:'src', src:SRC.stackGap, use:['The unresolved reconciliation','未解决的调和问题'] },
    ] },
  ] };
};

// ============================== ANCILLARY SERVICES ==============================
SEC_B.services = function (){
  return {
  head: ['Ancillary Services — the smallest leg, and it does not pay for duration',
         '辅助服务 — 最小的收入项，且不为时长付费'],
  cap: ["The model’s estimated ancillary share remains a dated assumption. Current official evidence reports service competition separately from energy trading.","模型中的辅助服务占比仍是带日期的估算假设。现行官方资料已分别报告辅助服务竞争和电能量交易。"],
  blocks: [
    { t:'card', mt:false, title:['Where the ancillary seed comes from','辅助服务种子值的来源'], badges:['calc','verify'], blocks:[
      { t:'kpis', items:[
        { l:['Merchant benchmark, CY2025','市场化收入基准，2025日历年'], v:perKW(O.merchPerKWMonth2025),
          d:['energy and ancillary combined, as published','按公布口径为电能量与辅助服务合计'], b:['tp'] },
        { l:['Estimated ancillary share','估算的辅助服务占比'], v:O.asShareEstimatedPct + '<small>%</small>',
          d:["this particular third-party benchmark has no public split","该第三方基准本身没有公开分项"], b:['verify'] },
        { l:['Ancillary seed, year 1','辅助服务种子值，第1年'], v:kMW(6240) + '<small>/MW/yr</small>',
          d:['saturation after year 1 is carried by the services curve','第1年之后的饱和由服务曲线承载'], b:['calc'] },
      ] },
      { t:'warn', text:["The reference model’s split remains an estimate for its specific third-party benchmark. CAISO DMM separately publishes energy and ancillary components for a defined 2025 battery sample in Figure 2.24. That sample cannot be substituted for the original index without reconciling assets, periods and costs.","参考模型的分项仍是针对该第三方基准的估算。CAISO DMM已在图2.24单列特定2025电池样本的电能量与辅助服务部分。更换原指数前，需对齐样本、期间和成本口径。"] },
      { t:'why', text:['Reserve awards are measured in MW. Maintaining sufficient charge can change the hours a battery is available to bid. The reference model holds the ancillary and contracted capacity lines flat above four hours. Longer-duration portfolio value needs its own buyer and contract evidence.',
        '备用服务按MW采购，剩余电量会影响电池在哪些时段能报价。参考测算将四小时以上的辅助服务和合同容量收入保持不变；更长时长对买方组合的价值需要另查合同依据。'],
        sig:['Verify charge availability and buyer terms','核实可用电量与买方条款'] },
      longDurationSource,
      { t:'src', src:SRC.splitGap, use:['The missing decomposition','缺失的拆解数据'] },
    ] },
  ] };
};

// ============================== DURATION ==============================
SEC_B.duration = function (){
  return {
  head: ['Storage Duration — four-hour reference, changing accreditation',
         '储能时长 — 四小时参考，核证规则正在变化'],
  cap: ['The reference model prices a four-hour RA design. CPUC decision D.26-07-008 changes storage qualification, and longer-duration slice-of-day treatment must be checked separately. A flat model curve above four hours is not a permanent rule for every contract.',
        '参考模型测算四小时容量充裕度方案。CPUC第D.26-07-008号决定调整储能资格认定，长时储能的分时段处理须另行核实。模型四小时以上的平坦曲线，并非适用于所有合同的永久规则。'],
  blocks: [
    { t:'card', mt:false, title:['Why the archetype is four hours','为何原型采用四小时'], badges:['official'], blocks:[
      { t:'table', head:[['Evidence','证据'],['Points to','指向']], rows:[
        [['Short-duration storage is tested on continuous four-hour discharge','短时储能需验证四小时持续出力'], ['reference design','参考设计']],
        [['Eight hours at maximum output qualifies for the longer forward charging period from 2027','自2027年起，按最大功率放电至少八小时可适用较长前向充电周期'], ['check the buyer’s hourly portfolio','核实买方逐时组合需求']],
        [['Ancillary services are procured in MW and do not scale with duration','辅助服务按MW采购，不随时长增长'], ['neutral','中性']],
        [['The midday trough is deep enough to fill four hours reliably','午间低谷足够深，可可靠地填满四小时'], ['not less than 4h','不少于4小时']],
        [['Degradation threatens the four-hour test itself, not just revenue','衰减威胁的是四小时测试本身，而不仅是收入'], ['4h plus augmentation headroom','4小时并预留增容裕度']],
      ] },
      { t:'why', text:['A fixed-MW commitment can lose qualifying capacity as the battery fades. For the reference four-hour asset, augmentation protects the promised output. A longer-duration proposal also needs a charging plan and an agreement that values the hours it can cover.',
        '电池衰减可能导致可兑现的合同MW下降。四小时参考项目通过补容维持承诺出力。更长时长的项目还需落实回充方案，并核实合同对额外交付时段如何定价。'],
        sig:['Size and cost augmentation against the delivery obligation','按合同交付义务确定补容规模与成本'] },
      longDurationSource,
      { t:'src', src:SRC.nqc, use:['The four-hour NQC basis','四小时净合格容量基准'] },
    ] },
    { t:'card', title:['Duration-Need Index','时长需求指数'], badges:['calc','illus'], live:true, blocks:[
      { t:'scorecard', id:'durFactors', bands:'durBands' },
    ] },
    { t:'card', title:['Marginal value of the fifth and sixth hour','第五、六小时的边际价值'], badges:['calc','illus'], blocks:[
      { t:'wf', cfg:{ dataset: M, steps:M.marginalHour, yfmt:v => fmtC(v) + 'k', h:250 } },
      { t:'cap', text:['The chart compares four and six hours in thousands of dollars per MW per year. Both designs have the same paid capacity in this reference contract. Added energy capacity changes the trading opportunity and project cost.',
                       '图中按每MW每年千美元比较四小时与六小时配置。两者在本参考合同中拥有相同付费容量；增加电量会改变交易机会和项目成本。'] },
      { t:'why', text:['Added trading income falls short of the extra cost in this example. For an eight-hour proposal, ask the buyer to price the charging flexibility recognized from 2027 and compare the offered premium with the added cost.',
        '在该参考项目中，增加的交易收入不足以覆盖延长时长的成本。评估八小时方案时，可请买方为2027年起可计入的充电灵活性报价，再与新增成本比较。'],
        sig:['Compare a buyer’s actual offer with the added cost','用买方实际报价对比延长时长的成本'] },
      longDurationSource,
    ] },
    { t:'card', title:['Augmentation readiness','扩容准备度'], badges:['illus'], live:true, blocks:[
      { t:'aug' },
      { t:'cap', text:['The fifth row tracks whether augmentation will restore the project’s sustained qualifying output after degradation. Check the date, cost and MW required by the signed contract.',
                       '第五项检查衰减后补容能否恢复项目的持续认可出力。需要按已签合同核对时间、成本及所需MW。'] },
    ] },
  ] };
};

// ============================== PIPELINE ==============================
SEC_B.pipeline = function (){
  return {
  head: ['Project Pipeline — 500 GW queued, and that is the constraint',
         '项目管线 — 500GW排队，而这正是约束所在'],
  cap: ['Interconnection has overtaken technology cost as the binding constraint on CAISO deployment. The pipeline is not an opportunity here, it is the obstacle.',
        '并网已取代技术成本，成为CAISO建设的约束性瓶颈。此处的管线并非机会，而是障碍。'],
  blocks: [
    { t:'card', mt:false, title:['Development stage probabilities','开发阶段概率'], badges:['illus'], blocks:[
      { t:'stageProb' },
      { t:'cap', text:['The reference weights are illustrative. Full, partial and interim deliverability can support different qualifying MW. Energy-only status gives zero. A signed RA contract determines what the project earns on eligible output.', '参考权重用于情景分析。全额、部分或临时送出资格对应的认可MW各异，纯电量接入为零。已签RA合同决定合资格出力能获得的收入。'] },
      deliverabilitySource,
    ] },
    { t:'card', title:['Announced versus probability-weighted','已公布容量与概率加权容量'], badges:['calc','illus'], blocks:[
      { t:'pipeChart', unit:'MW' },
      { t:'why', text:["These lines apply illustrative weights to projects at different stages. Check the network upgrade, delivery rights and commercial-operation date for each project competing for the buyer’s local capacity need.", "这两条曲线对不同开发阶段的项目采用示意权重。对同一地区争取容量合同的项目，应逐站核对电网升级、送出资格与商业投运日期。"],
        sig:["Compare deliverable MW by date", "按日期比较可交付MW"] },
    ] },
    { t:'card', title:['Seed project register','种子项目登记表'], badges:['illus'], blocks:[
      { t:'table', head:[['Project','项目'],['Region','区域'],['MW','MW'],['Hours','时长'],['COD','投运'],['Stage','阶段']],
        num:[2,3],
        rows: M.projects.map(p => [{b:[p.n, p.n]}, [p.region, p.region],
          String(p.mw), String(p.h), p.cod, {chip:'info', text:[p.st, p.st]}]) },
      { t:'cap', text:['Every row is a seed example. CAISO publishes net qualifying capacity by resource but not a project-level development pipeline with owners and dates — the same position PJM is in, and the opposite of ERCOT where tolled assets are publicly announced with named counterparties.',
                       '每一行均为种子示例。CAISO按资源公布净合格容量，但不公布含所有方与日期的项目级开发管线 — 与PJM情形相同，而与ERCOT相反（后者的租赁资产会具名公布交易对手）。'] },
      { t:'src', src:SRC.nqc, use:['NQC values by resource','按资源列示的净合格容量'] },
    ] },
  ] };
};

// ============================== GRID ==============================
SEC_B.grid = function (){
  return {
  head: ['Interconnection & Curtailment — the binding constraint, with no completion date',
         '并网与限电 — 没有完成日期的约束性瓶颈'],
  cap: ['Roughly 500 GW in the queue, batteries about 46% of it. This is the only relief item on this market\'s register with no year attached.',
        '排队量约500GW，其中储能约占46%。这是本市场登记表中唯一没有年份的缓解事项。'],
  blocks: [
    { t:'card', mt:false, title:['Interactive CAISO grid — past, current and planned','CAISO电网交互地图 — 过去、当前与规划'], badges:['official','public'], blocks:[
      { t:'geo-grid-map', data:gridMapById('caiso-grid-map') },
      { t:'why', text:["A queue position identifies a proposal. The location determines which reliability need a project can serve. In November, CAISO found the 2027 system filings sufficient across the five summer months, while a collective local deficiency in the PG&E area could range from zero to 1,472.57 MW, depending on the resources secured.", "排队位置反映项目所处阶段，场址决定能满足哪一处可靠性需求。CAISO在11月审核中确认，2027年五个夏月的系统容量合计达标；PG&E地区的集体本地容量缺口则随实际签约资源不同，在0至1,472.57 MW之间。"],
        sig:["Test local capacity and grid access", "核查本地容量与接网条件"] },
      { t:'src', src:{ file:CURRENT_MARKET_OUTLOOK.sources.local.title, url:CURRENT_MARKET_OUTLOOK.sources.local.url, date:CURRENT_MARKET_OUTLOOK.sources.local.publishedOn, cy:CURRENT_MARKET_OUTLOOK.sources.local.locator, status:['Official assessment','官方评估'] }, use:['2027 aggregate and local capacity filings','2027年全区及本地容量申报情况'] },
      { t:'src', src:SRC.fleet, use:['Queue size and composition','排队规模与构成'] },
    ] },

    { t:'congestion', data:congestionFor('caiso') },

  ] };
};

// ============================== BENCHMARK ==============================
SEC_B.benchmark = function (){
  return {
  head: ['CAISO vs PJM vs ERCOT — three answers to one question',
         'CAISO、PJM与ERCOT对比 — 对同一问题的三种答案'],
  cap: ['Three US markets under one federal tax regime, differing on whether capacity should be centrally cleared, bilaterally negotiated, or not paid for at all.',
        '三个美国市场适用同一联邦税制，其差异在于容量应当集中出清、双边协商，还是完全不予支付。'],
  blocks: [
    { t:'card', mt:false, title:['The three bargains','三种取舍'], badges:['calc'], blocks:[
      { t:'table', head:[['Question','问题'],['CAISO','CAISO'],['PJM','PJM'],['ERCOT','ERCOT']], rows:[
        [{b:['How is capacity paid for?','容量如何获得支付？']},
         ['Bilateral RA contract','双边容量充裕度合约'], ['Central auction','集中拍卖'], ['Not at all','完全不支付']],
        [{b:['Is the price observable?','价格是否可观测？']},
         ['No — benchmarks and ranges only','否 — 仅有基准与区间'], ['Completely','完全可观测'], ['No — and no price exists','否 — 且不存在价格']],
        [{b:['How long is it secured for?','锁定期限多长？']},
         ['5–15 years, negotiated','5–15年，协商确定'], ['1 delivery year','1个实需年度'], ['7 years, by private toll','7年，通过私下租赁']],
        [{b:['Does duration above 4h pay?','4小时以上的时长是否有回报？']},
         ['Flat RA fee in the reference case. Check hourly value for qualifying 8h+ assets.','参考项目的容量费不变。合格的八小时及以上资产需另查逐时价值。'], ['Four to six hours gains nine class-rating points in 2028/29.','2028/29年度四至六小时的类别容量认定提高九个百分点。'], ['Only through the toll, unquantified','仅通过租赁，且无法量化']],
        [{b:['What is scarce?','稀缺的是什么？']},
         ['Interconnection','并网'], ['Interconnection','并网'], ['Margin','margin']],
        [{b:['Contracted share of revenue','合同化收入占比']},
         ['Most of it','大部分'], ['About half','约一半'], ['All or none, depending on the toll','取决于租赁，要么全部要么没有']],
      ] },
      { t:'why', text:['The last two rows are the ones that matter for an allocation. CAISO and PJM both make interconnection the scarce thing and both keep a contracted revenue line worth having; ERCOT makes entry easy and lets the margin be competed away instead. So CAISO and PJM are closer to each other than either is to ERCOT — which is worth knowing before treating "US storage" as one exposure. A portfolio holding CAISO and PJM is holding one bet on queue scarcity twice; a portfolio holding either alongside ERCOT is holding genuinely different risks.',
        '最后两行对配置决策最为重要。CAISO与PJM都使并网成为稀缺要素，且都保有值得持有的合同化收入；而ERCOT使准入变得容易，转而任由margin被竞争消解。因此CAISO与PJM之间的相似度，高于二者中任一方与ERCOT的相似度 — 在将“美国储能”视为单一敞口之前，这一点值得了解。同时持有CAISO与PJM的组合，实际上是对排队稀缺性下了两次同样的注；而将其中任一与ERCOT同时持有的组合，所承担的才是真正不同的风险。'],
        sig:['CAISO and PJM are the same bet twice','CAISO与PJM是同一注下了两次'] },
    ] },
    { t:'card', title:['What the federal layer does not differentiate','联邦层面不产生区分的部分'], badges:['official'], blocks:[
      { t:'note', text:['The §48E investment tax credit is 30% of eligible basis in all three markets, is voided by the same Material Assistance Cost Ratio in all three, and is seeded at zero in all three. NREL\'s $334/kWh four-hour capex benchmark is the same source for CAISO and PJM, and is decomposed and re-assembled at two hours for ERCOT. So a reader turning the ITC on in the Investment Lab moves all three US markets by the same proportion and changes nothing about which ranks higher.',
                        '§48E投资税收抵免在三个市场均为合格投资基础的30%，均因同一实质协助成本比率而失效，且在三者中种子值均为零。NREL每kWh $334的四小时造价基准对CAISO与PJM为同一来源，对ERCOT则经拆解后在两小时口径下重组。因此，读者在投资测算模块中启用ITC，将使三个美国市场按相同比例变动，完全不改变其排序。'] },
      { t:'why', text:['That is the point of carrying three US markets rather than one. Everything federal is held constant by construction — tax, tariffs, the capex benchmark, the opex convention — so every difference the league table shows between CAISO, PJM and ERCOT is a difference in market design and nothing else. It is the cleanest controlled comparison on this platform.',
        '这正是纳入三个美国市场而非一个的意义所在。所有联邦层面因素在建模上均保持恒定 — 税收、关税、造价基准、运维成本惯例 — 因此排行榜中CAISO、PJM与ERCOT之间显示的每一处差异，都仅仅是市场机制的差异。这是本平台最纯粹的受控比较。'],
        sig:['Federal held constant, so every difference is market design','联邦层面保持恒定，故所有差异均源于市场机制'] },
    ] },
  ] };
};

// ============================== PORTFOLIO ==============================
SEC_B.portfolio = function (){
  return {
  head: ['Portfolio / Fund View — screening a CAISO opportunity','组合与基金视图 — CAISO机会筛选'],
  cap: ['A worked screening example on this dashboard\'s own assumptions. Illustrative — it demonstrates the gate sequence, not a transaction.',
        '基于本看板自身假设的筛选示例。仅作示意，用于演示门槛顺序，而非真实交易。'],
  blocks: [
    { t:'card', mt:false, title:['Investment Committee gates','投委会门槛'], badges:['calc'], blocks:[
      { t:'gates', items:[
        { n:['Gate 1 — Verify deliverable MW','门槛1 — 核定可交付MW'],
          d:['Check the awarded MW under full, partial or interim deliverability and the effective dates. An energy-only interconnection has zero net qualifying capacity.', '核对全额、部分或临时送出资格下获准的MW及生效日期。纯电量接入的净合格容量为零。'],
          c:'critical', s:['Tie contracted MW to delivery rights','按送出资格核定合同MW'] },
        { n:['Gate 2 — The RA price, the counterparty and the tenor','门槛2 — 容量充裕度价格、交易对手与合约期限'],
          d:['There is no clearing price. Reported RA runs ' + perKW(O.raRangeLo) + ' to ' + perKW(O.raRangeHi) + ' in unconstrained areas, a threefold spread, and where a project lands is a commercial outcome. Tenors run ' + O.raTenorLo + '–' + O.raTenorHi + ' years and mostly are not published.',
             '不存在出清价格。非受限区域已报告的容量充裕度价格自' + perKW(O.raRangeLo) + '至' + perKW(O.raRangeHi) + '，相差三倍，项目最终落点属商业谈判结果。合约期限为' + O.raTenorLo + '–' + O.raTenorHi + '年，且多数未公开。'],
          c:'critical', s:['The widest contracted band on the platform','本平台最宽的合同化区间'] },
        { n:['Gate 3 — Four hours, and the augmentation plan behind it','门槛3 — 四小时，及其背后的增容计划'],
          d:['Size augmentation to maintain contracted MW as the battery fades. For longer-duration projects, verify charging access and the buyer’s hourly use of the qualified resource.',
             '按电池衰减后的合同MW确定补容需求。对更长时长的项目，还须核查充电条件和买方如何在各时段使用认可容量。'],
          c:'serious', s:['Match the design to the contract','按合同核实设计'] },
        { n:['Gate 4 — Queue position and study timeline','门槛4 — 排队位置与研究周期'],
          d:['Roughly ' + O.queueTotalGW + ' GW queued with batteries about ' + O.queueBatterySharePct + '% of it. Interconnection has overtaken technology cost as the binding constraint, and the reform has no completion date.',
             '排队量约' + O.queueTotalGW + 'GW，其中储能约占' + O.queueBatterySharePct + '%。并网已取代技术成本成为约束性瓶颈，且相关改革没有完成日期。'],
          c:'critical', s:['The scarce asset in this market','本市场的稀缺资产'] },
        { n:['Gate 5 — FEOC material-assistance documentation','门槛5 — FEOC实质协助合规文件'],
          d:['Failing the Material Assistance Cost Ratio voids the §48E credit entirely. Federal, and identical to PJM and ERCOT.',
             '未通过实质协助成本比率将使§48E抵免完全失效。该项属联邦层面，与PJM及ERCOT完全一致。'],
          c:'critical', s:['A cliff, not a slope','断崖式，而非递减式'] },
      ] },
      { t:'ic', b:['Screening conclusion: ','筛选结论：'],
        text:['Check how many MW the grid will recognize, when the rights take effect and which buyer will pay for them. Use the signed price, tenor, performance obligations and retained trading share to compare the contract with the cost of the site.', '核实电网可认可多少MW、何时生效、由哪一方付款。用已签价格、期限、履约义务和业主留存的交易收益，评估合同能否覆盖该场址成本。'] },
      deliverabilitySource,
    ] },
  ] };
};

// ============================== DATA & METHODOLOGY ==============================
SEC_B.data = function (){
  return {
  head: ['Data & Methodology — a fully published framework and no published price',
         '数据与方法 — 完整公开的制度框架，与完全不公开的价格'],
  cap: ['CAISO documents the rules by which a project qualifies for Resource Adequacy in detail, and leaves what it will be paid to bilateral negotiation.',
        'CAISO详尽记录了项目取得容量充裕度资格所依据的规则，而将其所获报酬留给双边协商决定。'],
  blocks: [
    { t:'card', mt:false, title:['What is not published — and what this dashboard uses instead','未公开的内容 — 以及本看板的替代做法'], badges:['official'], blocks:[
      { t:'table', head:[['Item','项目'],['Publication status','公开状态'],['Why','原因'],['What is used instead','替代做法']],
        rows: M.notPublished.map(x => [{b:x.item}, {chip:'serious', text:x.status}, x.why, x.instead]) },
      { t:'why', text:['The first two entries decide more of the CAISO answer than the rest of the dashboard combined, and they pull in opposite directions. There is no clearing price for the revenue line that is most of the income, so the contracted band is the widest on this platform. And the one published full-stack figure does not reconcile to the benchmarks that should compose it, leaving roughly ' + perKW(O.fullStackResidual) + ' unexplained. Neither gap is closeable by better analysis.',
        '前两项对CAISO结论的影响超过看板其余部分的总和，且二者作用方向相反。构成收入主体的那条收入线不存在出清价格，因此其合同化区间为本平台最宽。而唯一公开的全口径收入数字，又无法与本应构成它的各项基准相调和，留下约' + perKW(O.fullStackResidual) + '无法解释。这两项缺口均无法通过更深入的分析弥补。'],
        sig:['No clearing price, and a stack that does not reconcile','没有出清价格，且收入结构无法调和'] },
      { t:'src', src:SRC.raPriceGap, use:['Why no project-specific RA price exists','为何不存在项目专属的容量充裕度价格'] },
      { t:'src', src:SRC.stackGap, use:['The unresolved full-stack residual','未解决的全口径收入残差'] },
      { t:'src', src:SRC.splitGap, use:['The estimated energy / ancillary split','估算的电能量与辅助服务拆分'] },
      { t:'src', src:SRC.tenorGap, use:['The missing tenor distribution','缺失的期限分布数据'] },
    ] },

    { t:'card', title:['Evidence ladder — what would upgrade each number','证据阶梯 — 各数值的升级路径'], badges:['calc'], blocks:[
      { t:'table', head:[['Source that would settle it','可确证的来源'],['What it settles','可确证的内容']],
        rows: M.evidenceLadder.map(e => [{b:e.n}, e.d]) },
    ] },

    { t:'card', title:['Methodology — how this market is normalised','方法论 — 本市场的归一化方式'], badges:['calc'], blocks:[
      { t:'table', head:[['Decision','决策'],['What this dashboard does','本看板的处理'],['Why','原因']], rows:[
        [{b:['Capacity risk class','容量收入风险类别']},
         ['Standard contracted fields, not the auction-renewal class.','采用标准合同化字段，而非拍卖续期类别。'],
         ['A CAISO project signs a multi-year bilateral contract. PJM needs auction-renewal because a BRA procures one delivery year; RA does not work that way.','CAISO项目签订的是多年期双边合约。PJM之所以需要拍卖续期类别，是因为其基准剩余容量拍卖仅采购一个实需年度；容量充裕度并非如此运作。']],
        [{b:['Merchant vintage','市场化收入口径年度']},
         ['Year 1, both legs, from the same published benchmark.','第1年，两个收入项均取自同一已公布基准。'],
         ['RA is additive to merchant — the owner sells capacity and still trades energy — so merchant is exposed from commercial operation. See src/comparison/vintage.js.','容量充裕度与市场化收入并存 — 业主出售容量的同时仍进行电能量交易 — 因此市场化收入自商业运行起即处于敞口状态。详见src/comparison/vintage.js。']],
        [{b:['Ancillary saturation','辅助服务饱和']},
         ['Carried by `servicesCurve`, not folded into the seed.','由`servicesCurve`承载，而非并入种子值。'],
         ['A seed is a level at a stated year and a curve is what happens after it. The same treatment PJM, Ireland and Romania use.','种子值是特定年度的水平，曲线是其后的演变路径。与PJM、爱尔兰及罗马尼亚采用相同处理方式。']],
        [{b:['Duration derating','时长折减']},
         ['The reference contract pays the same MW at four hours and above.','参考合同对四小时及以上设计采用相同付费MW。'],
         ['The model holds this capacity curve flat. Under D.26-07-008, the buyer may recognize additional charging flexibility for 8h+ storage from 2027. Any agreed premium is project-specific.','模型将该容量曲线保持平坦。按D.26-07-008，自2027年起，买方可计入八小时及以上储能的额外充电灵活性，实际溢价由项目合同约定。']],
        [{b:['The full-stack residual','全口径收入残差']},
         ['Recorded, not allocated.','予以记录，不作分摊。'],
         ['Assigning roughly ' + perKW(O.fullStackResidual) + ' to either leg on no evidence would move the modelled return by more than most assumptions on this page.','在毫无证据的情况下将约' + perKW(O.fullStackResidual) + '归入任一收入项，其对建模回报的影响将超过本页多数假设。']],
        [{b:['The §48E tax credit','§48E税收抵免']},
         ['Seeded at zero, editable in the dedicated Investment Lab page.','种子值为零，可在独立投资测算页面中调整。'],
         ['Identical to PJM and ERCOT. Federal, so it moves all three US markets by the same proportion.','与PJM及ERCOT完全一致。该项属联邦层面，故对三个美国市场的影响比例相同。']],
      ] },
      { t:'note', b:['Currency: ','货币：'],
        text:['All figures are in US dollars, which is also the platform\'s comparison currency. CAISO, PJM and ERCOT are the only markets on this platform whose published economics carry no FX assumption at all.',
              '所有数字均以美元计，而美元同时也是本平台的对比货币。CAISO、PJM与ERCOT是本平台仅有的三个已发布经济性数据完全不含汇率假设的市场。'] },
    ] },

    { t:'card', title:['Source register','来源登记册'], badges:['official'], blocks:[
      { t:'table', head:[['Source','来源'],['Status','状态'],['Vintage','数据时点'],['Coverage','覆盖范围']], rows:[
        [{b:['CAISO — 2026 NQC values','CAISO — 2026年净合格容量数值']}, {chip:'good', text:SRC.nqc.status}, SRC.nqc.date, SRC.nqc.cy],
        [{b:['CPUC — Slice of Day guide','CPUC — 分时段机制指引']}, {chip:'good', text:SRC.sod.status}, SRC.sod.date, SRC.sod.cy],
        [{b:['CAISO — Special Report on Battery Storage','CAISO — 储能专题报告']}, {chip:'good', text:SRC.caisoStorage.status}, SRC.caisoStorage.date, SRC.caisoStorage.cy],
        [{b:['Modo Energy — RA benchmark','Modo Energy — 容量充裕度基准']}, {chip:'warn', text:SRC.raBench.status}, SRC.raBench.date, SRC.raBench.cy],
        [{b:['Modo Energy — merchant benchmark','Modo Energy — 市场化收入基准']}, {chip:'warn', text:SRC.merchBench.status}, SRC.merchBench.date, SRC.merchBench.cy],
        [{b:['Reported RA contract range','已报告的容量充裕度合约区间']}, {chip:'warn', text:SRC.raRange.status}, SRC.raRange.date, SRC.raRange.cy],
        [{b:['NREL — utility-scale storage cost','NREL — 公用事业级储能成本']}, {chip:'good', text:SRC.nrel.status}, SRC.nrel.date, SRC.nrel.cy],
        [{b:['IRC §48E and the OBBBA','美国税法典§48E与OBBBA法案']}, {chip:'good', text:SRC.itc.status}, SRC.itc.date, SRC.itc.cy],
      ] },
      { t:'src', src:SRC.nqc, use:['The NQC values and the four-hour basis','净合格容量数值与四小时基准'] },
      longDurationSource,
      { t:'src', src:SRC.itc, use:['The tax credit and the rules that gate it','税收抵免及作为其前置条件的规则'] },
    ] },

    { t:'card', title:['Glossary','术语表'], badges:['official'], blocks:[ { t:'glossary' } ] },

    { t:'card', title:['Export','数据导出'], badges:['calc'], blocks:[
      { t:'cap', text:['Exports this dashboard\'s KPI set with its seed tag and vintage. The framework inputs are primary-source; every price is a third-party benchmark or a derived figure and is labelled as such.',
                       '导出本看板KPI集合及其种子标签与数据时点。制度框架类输入来自原始出处；所有价格均为第三方基准或推导值，并已如此标注。'] },
      { t:'exports' },
    ] },
  ] };
};

/* Investment Case and Entry: the investment-view revision. The content is the
   shared component, which reads this market's view and ledger as its dashboard
   registered them. There is no build pathway for this market yet, so Entry is
   the ledger. */
SEC_B.case = () => ({ head: ['Investment Case — who should enter, and by which route', '投资判断 — 谁应该进入，走哪条路径'], blocks: [
  { t: 'p', text: ['Long resource adequacy contracts and the longest-established financing market here, around a reference project that returns 3.2% on the model.', '资源充裕度合同期限长，融资市场历史最久；但参考项目的模型回报仅为3.2%。'] },
  { t: 'investment-case', marketId: 'caiso' },
] });
SEC_B.entry = () => ({ head: ['Entry — what it costs before the first dollar of revenue', '进入成本 — 第一笔收入之前要付出什么'], blocks: [
  { t: 'p', text: ['An interconnection request carries a fee, a study deposit and a readiness deposit, about USD 455,000 on the reference project, and the readiness deposit is then topped up against the assigned upgrade cost.', '提交并网申请须缴纳申请费、研究押金与商业成熟度保证金，以参考项目计约45.5万美元；其后还须按所分摊的升级费用补足商业成熟度保证金。'] },
  { t: 'entry-ledger', marketId: 'caiso' },
] });

  return SECTIONS;
}
