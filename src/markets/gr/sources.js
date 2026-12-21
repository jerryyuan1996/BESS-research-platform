import { researchSource as ref } from '../_shared/researchMarket.js';
import { GR_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

// Dates on live series are review cutoffs. The locator identifies the underlying period.
export const SRC = {
  stock: ref('ADMIE · Monthly Energy Bulletin', '2026-10', 'Storage injection and absorption, p.25',
    'https://www.admie.gr/sites/default/files/attached-files/type-file/2026/12/Energy_Report_202610_v1.1_en.pdf#page=25',
    ['Installed storage power and monthly energy in each direction', '储能双向装机功率及月度电量'], { format: 'PDF', frequency: 'Monthly' }),
  rounds: ref("EU JRC · JRC148274", "2026", "Greece, p.169",
    "https://publications.jrc.ec.europa.eu/repository/bitstream/JRC148274/JRC148274_01.pdf#page=169",
    ["Three rounds, duration, aid and pumped storage","三轮招标、时长、支持和抽蓄供给"], { format: 'PDF' }),
  regulator: ref("RAAEY · National Report 2025", "2025", "Storage auctions, pp.85–86",
    "https://www.ceer.eu/wp-content/uploads/2026/02/National-Report-2025_Greece.pdf",
    ["Award terms and start of support","中标条件及支持起算日"], { format: 'PDF' }),
  scheme: ref("European Commission · SA.64736", "2022", "Initial decision, ¶18–19",
    "https://ec.europa.eu/competition/state_aid/cases1/202240/SA_64736_400E7A83-0000-C599-B417-2392BF680950_60_1.pdf",
    ["Two-way adjustment in the original scheme","原支持方案的双向调整"], { format: 'PDF' }),
  reference: ref("RAAEY · E-65/2025", "2025", "Art. 7, p.16",
    "https://www.raaey.gr/energeia/wp-content/uploads/2025/10/%CE%A8%CE%97%CE%918%CE%99%CE%94%CE%9E-989.pdf#page=16",
    ["Group net revenue reference for settlement","结算采用的组别净收入基准"], { format: 'PDF' }),
  queue: ref(CONSTRAINT_SOURCE.file, "2026-11-13", "Standalone storage ranking",
    CONSTRAINT_SOURCE.url,
    ["Ranked applications and offer ceiling","入围申请与接网报价上限"]),
  commissioned: ref("PPC · Amyntaio", "2026-12-08", "Operating assets",
    "https://www.ppcgroup.com/en/investor-relations/announcements/stock-news/stock-news-2026/the-first-four-hour-battery-energy-storage-system-in-greece-enters-operation/",
    ["Operating durations and sites","已投运项目的时长与场址"], { issuer: true }),
  activation: ref("ADMIE · Energy", "2026-12-21", "Activated energy, rolling",
    "https://www.admie.gr/en/data-type/activated-energy-prices",
    ["Balancing energy prices and revisions","平衡电量价格与修订版本"]),
  reserve: ref("ADMIE · Reserve", "2026-12-21", "Reserve prices, rolling",
    "https://www.admie.gr/en/market/market-statistics/key-data/prices-of-balancing-reserves",
    ["Reserve prices by product","分产品备用价格"]),
};
export const sources = SRC;
export default SRC;
