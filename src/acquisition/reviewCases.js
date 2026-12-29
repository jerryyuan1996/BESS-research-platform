import { opportunityById } from '../opportunities/catalog.js';
import { designRunOptions } from '../comparison/designFit.js';
import { degradationFactor } from '../comparison/engine.js';
import { newStorageFactor, ratingUrl } from '../markets/it/data/capacityFactors.js';

// Opt-in RTB comparisons. Only the selected illustration crosses into the Lab.
// Keep the project form and the approved defaults intact when switching cases.
const auctionForecast = 'https://modoenergy.com/research/en/italy-2028-capacity-market-auction-batteries';
const hourlyFCR = 'https://www.fingrid.fi/en/news/news/2026/the-procurement-of-frequency-containment-reserves-will-be-focused-to-the-hourly-market-in-2027';
const esoo = 'https://www.aemo.com.au/-/media/files/electricity/wem/planning_and_forecasting/esoo/2026/2026-wem-electricity-statement-of-opportunities.pdf#page=77';
const fixedPrice = 'https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/reserve-capacity-price';
const amount = n => n.toLocaleString('en-GB',{maximumFractionDigits:2});

// Only independent research calls supply stress assumptions. The public Lab
// imports the first entry point, keeping these studies out of the client bundle.
export const publicReviewCases = market => buildReviewCases(market);
export const reviewCases = market => buildReviewCases(market, {
  unawarded: item => [item('unawarded',['No award · Merchant only','未获授标，纯交易'],'mer',4,{},[
          'No capacity revenue or MACSE payment.','不计容量收入或 MACSE 付款。'])],
  hourly: (item,e,annualOnly,sources) => [item('hourly-stress',['Hourly reserves, trading down 20%','保留小时备用，交易降两成'],'toll',2,
          {services:0,merchGross:e.merchGross*.8},annualOnly,{},sources)],
  reserves(item,e,sources) {
      const noReserve={additionalReserveNetPerMW:0};
      const none=['Stress test excluding both annual and hourly reserve income.','压力测试同时剔除年度和小时备用收入。'];
      return [
        item('no-reserves',['Floor, no reserves','有保底，无备用'],'toll',2,{services:0},none,noReserve,sources),
        item('merchant-only',['No floor or reserves','无保底，无备用'],'mer',2,{services:0},none,noReserve,sources),
        item('stress',['No reserves, trading down 20%','无备用，交易再降两成'],'toll',2,{services:0,merchGross:e.merchGross*.8},none,noReserve,sources),
      ];
  },
  terms: [10,5,1],
  prices: (item,hours,e,sources) => [.85,.8,.75].map(r=>item('price-'+r,[amount(100*r)+'% of capacity price','容量价格取原值的 '+amount(100*r)+'%'],'cap',hours,{contracted:e.contracted*r},[
          'Price sensitivity only. No further volume deduction.','仅测试容量单价，不额外压低申报量。'],{},sources)),
});

function buildReviewCases(market, studies) {
  const {economics:e, ranges} = market.comparison;
  const item = (id, label, route, hours, economicOverrides, note, extra={}, sources=[]) => ({
    id, label, note, sources, inputs:{
      play:{route,hours}, strategyId:route, economicOverrides,
      runOptions:designRunOptions(market,route,hours), ...extra,
    },
  });
  switch(market.manifest.id) {
    case 'it': {
      // Public pre-auction sensitivities per credited MW, never award observations.
      const zonal = (id,zone,label,premium,north=false) => {
        const factor=newStorageFactor(zone,4);
        if(factor==null)throw Error('Missing new-storage factor');
        const contracted=Math.round(premium*factor);
        const gross=ranges.merchGross.min;
        const overrides=north?{contracted,merchGross:gross,services:Math.round(gross/9)}:{contracted};
        const calc='€'+amount(premium)+' × '+amount(100*factor)+'% = €'+amount(contracted);
        return item(id,label,'cap',4,overrides,[
          'Pre-auction scenario, '+calc+'/installed MW/year. '+(north?'Uses northern trading and services.':'Only the capacity fee changes.'),
          '拍卖前预测情景，'+calc+'/装机 MW·年。'+(north?'同时采用北部交易及辅助服务收入。':'仅替换容量费，其他收入沿用原假设。')
        ],{},[[ratingUrl+'#page=33',['Table 11','官方表 11']],[auctionForecast,['Price scenario','预测价依据']]]);
      };
      return [
        item('legacy',['2027 · Earlier award','2027 年早期授标'],'cap',4,{},[
          'Verify credited MW, award term and transfer rights before relying on this earlier contract.',
          '核实原授标容量、期限和转让权后再采用早期合同收入。']),
        ...(studies?.unawarded(item) ?? []),
        zonal('north','north',['2028 · North, regional trading','2028 年北部，采用地区交易收入'],58900,true),
        zonal('north-fee','north',['2028 · North / Centre-North, fee only','2028 年北部及中北部，仅换容量费'],58900),
        zonal('centre-south','centreSouth',['2028 · Centre-South','2028 年中南部'],42700),
        zonal('south','south',['2028 · South','2028 年南部'],37800),
        zonal('calabria','south',['2028 · Calabria','2028 年卡拉布里亚'],35200),
        zonal('islands','islands',['2028 · Sicily / Sardinia','2028 年西西里及撒丁岛'],42700),
      ];
    }
    case 'fi': {
      const sources=[[hourlyFCR,['2027 procurement','2027 年采购决定']]];
      const annualOnly=['Annual FCR fees excluded. The hourly reserve sensitivity remains.','剔除年度备用费，保留小时备用收入假设。'];
      return [
        item('floor',['Original floor','原七年保底'],'toll',2,{},[
          'The original floor is based on net trading plus annual reserves. Hourly reserve income is separate.',
          '原保底按净交易收入与年度备用费之和估算，小时备用收入另算。'],{},sources),
        item('hourly',['Floor and hourly reserves','保底及小时备用'],'toll',2,{services:0},annualOnly,{},sources),
        item('hourly-reset',['Floor rebased on trading','按净交易收入重估保底'],'toll',2,
          {services:0,toll:(1-e.feePct/100)*e.merchGross/2},[
            'Assume a new seven-year floor at 50% of net trading alone. Hourly reserves remain exposed.',
            '假设新七年保底仅按净交易收入的 50% 签订，小时备用收入保留风险敞口。'],{},sources),
        ...(studies?.hourly(item,e,annualOnly,sources) ?? []),
        item('hourly-merchant',['Hourly reserves, no floor','小时备用，无保底'],'mer',2,{services:0},annualOnly,{},sources),
        ...(studies?.reserves(item,e,sources) ?? []),
        ...[2,4].map(h=>item('merchant-'+h,['Merchant and reserves','交易及备用'],'mer',h,{},[
          'Compare duration without assuming a floor.','不计保底，比较不同时长。'])),
      ];
    }
    case 'wa': {
      const hours=8, required=7.5, years=10;
      const sources=[[fixedPrice,['Price election','固定价选择']],[esoo,['ESOO table 25','ESOO 表 25']]];
      const test=(id,label,fixed)=>{
        const runOptions=designRunOptions(market,'cap',hours);
        const factors=Array.from({length:years},(_,i)=>Math.min(1,hours*degradationFactor(e,fixed?years:i+1)/required));
        const mw=amount(factors.at(-1)*market.comparison.archetype.powerMW);
        return item(id,label,'cap',hours,{contractYears:years},[
          (fixed?'Use '+mw+' MW throughout.':'Assume annual re-nomination down to '+mw+' MW.')+' Test 7.5h for long-duration eligibility. Verify credits, election and delivery.',
          (fixed?'十年按 '+mw+' MW 固定申报。':'假设可逐年调整申报量，第十年初降至 '+mw+' MW。')+'按 7.5 小时测试长时资格，需核实获配量、选择回执与交付能力。'
        ],{runOptions:{...runOptions,committedCapacityShares:factors}},sources);
      };
      return [
        test('fixed',['Ten years, fixed MW','十年固定申报量'],true),
        test('annual',['Ten years, annual MW','十年逐年调整申报量'],false),
        ...(studies?.terms ?? [10]).map(y=>item('term-'+y,[(y===1?'First year only':y+' years at the reference capacity'),y+' 年确定期，原容量曲线'],'cap',hours,{contractYears:y},[
          'The standard capacity curve applies. Subsequent renewals are at risk. Flexible payments include only a positive top-up.',
          '沿用常规容量曲线，确定期后按风险续约，灵活容量只计正补差。'],{},sources)),
        ...(studies?.prices(item,hours,e,sources) ?? []),
      ];
    }
    case 'de': {
      const monthsToOperation=opportunityById('de-existing-node').screeningByInvestor.infraFund.baselineMonths;
      const lease=(toll,tollYears)=>item('toll-'+toll+'-'+tollYears,
        [tollYears+' years · €'+amount(toll)+'/MW/year',tollYears+' 年租赁，每 MW 每年 €'+amount(toll)],
        'toll',4,{toll,tollYears},toll>ranges.toll.max?
          ['Above the reference range. Use only to check the pricing logic.','高于参考区间，仅用于校验估值逻辑。']:
          ['Assumed rent on the full plant, then merchant exposure. Check restrictions at the connection point.',
           '假设整站收取租金，到期恢复市场化交易。需核实接网限制。'],{monthsToOperation});
      return [
        item('merchant',['Merchant only','纯交易'],'mer',4,{},['No rent or capacity income.','不计租金或容量费。'],{monthsToOperation}),
        ...[5,7,10].map(years=>lease(e.toll,years)),lease(152000,5),lease(ranges.toll.max,5),lease(160000,5)
      ];
    }
    default:return [];
  }
}
