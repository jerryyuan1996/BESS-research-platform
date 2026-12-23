// December 2026 market review. All writes go through the analyst's batch writer.
import { createViewStore } from '../writer.mjs';
import { loadMarketOutlook } from '../../../src/marketOutlook/load.js';

const theses = {
  "wa": [
    "Capacity payments will lead Western Australian battery earnings. The eight-hour design has the strongest case where extra energy protects peak credits as cells age. I favour buying into awarded projects with firm network access.",
    "西澳电池未来几年的收入重心在容量费。八小时设计最有价值的场景，是多装的电量能在电芯衰减后保住峰值额度。我倾向在项目拿到额度、锁定接网功率后跟投。"
  ],
  "ie": [
    "Sites that can reduce wind curtailment at low incremental cost should lead the ten-year procurement. Extending an existing connection has an advantage over the six-hour build. The reserve tariff bridge ends by April 2029.",
    "单位成本低、能实际减少弃风的站点将领跑十年期长时采购。利用既有接网权延长时长更有优势，六小时新建仍低于基金回报门槛。相关备用过渡费率最晚于 2029 年 4 月底结束。"
  ],
  "ro": [
    "As more batteries qualify, short-duration balancing margins will compress. I favour operating projects with transferable minimum payments and proven evening delivery. The two-hour build still falls short even with the assumed capital grant.",
    "随着越来越多电池拿到备用资格，短时平衡利润将收窄。优先看保底能转让、晚峰有稳定送电记录的在运站。两小时新建即使计入假设补助，仍低于回报门槛。"
  ],
  "jp_kyushu": [
    "Kyushu’s early advantage comes from charging through curtailment before new batteries absorb the surplus. I prefer operating awards with a record of six-hour delivery and low-cost charging. Price only the trading profit retained after refunds.",
    "九州的先发优势是趁新电池尚未吸收完午间富余电量，在限发时低价充电。我更看好有六小时交付和低价充电实绩的在运长约电站，按返还后留存的利润出价。"
  ],
  "jp_hokkaido": [
    "On Hokkaido, winter recharging is the scarce right. I prefer plants able to serve consecutive evening peaks with the existing connection. As imports and exports grow, spare charging capacity in the cheapest hours becomes more valuable.",
    "北海道稀缺的是冬季补电能力。优先看靠现有接网条件就能连续覆盖晚峰的在运站。跨海输电扩容后，最便宜几个小时里的取电余量会更值钱。"
  ],
  "caiso": [
    "With regulation crowded, I expect the largest premium in local resource adequacy contracts for constrained summer evenings. I favour operating four-hour assets with reliable recharge, monthly delivery records and transferable contracts.",
    "调频市场已经拥挤。未来最有溢价的是能在夏季晚峰向受限地区交付的本地容量合同。我更看好补电稳定、逐月履约记录扎实、合同可承接的四小时在运电站。"
  ],
  "ca_on": [
    "Twenty-year contracts bring competition. The strongest Ontario bids will pair low lifetime delivery costs with a site that relieves a real local constraint. The first window sets the eight-hour cost benchmark.",
    "二十年长约会加剧价格竞争。最有胜算的安省项目既能控制全期交付成本，又能缓解当地输电瓶颈。首轮八小时合同给出了衡量成本竞争力的基准。"
  ],
  "sa": [
    "The second procurement expands to 12 GWh. I expect operators who can guarantee output in summer and fix long-term replacement costs to retain the best margins as bids tighten.",
    "第二批采购扩至 12 GWh。随着报价竞争加剧，能保证夏季出力、锁定长期换芯成本的运营商最有可能保住利润。"
  ],
  "es": [
    "The best early returns should go to solar operators that can add batteries on existing connections. New storage will compete for cheap midday output and flexible loads will compete for short evening peaks.",
    "能复用接网工程的光伏业主最有机会先赚到配储收益。午间低价电会被新增储能分走，短时晚峰又面临灵活负荷竞争。先投运、少花接网费的项目占优。"
  ],
  "nl": [
    "I favour leases that keep rent flowing during grid restrictions and transfer peak charges to the tenant. Where the top trading hours coincide with restrictions, those terms can be worth more than a higher headline rent.",
    "优先谈电网限用时继续收租、峰值网费由承租方承担的长约。对限用和高毛利时段重合的项目，这两项约定带来的价值会超过更高的名义租金。"
  ],
  "gr": [
    "I favour operating awards that outperform their peers and can transfer the remaining support. The first annual reconciliation reveals more about acquisition value than the grant per MW.",
    "优先收购交易表现领先同组、剩余支持资格可以转让的在运站。首年清算后的净回款，比每 MW 补助金额更能说明资产价值。"
  ],
  "pt": [
    "Grid access will be expensive. I favour sites where sharing works brings revenue forward and leaves both sides of the daily trade intact. Lost charging hours are the first deduction from my bid.",
    "接网权竞争会推高报价。优先看能靠共用工程提前收款、又能保住午间充电和晚峰放电的站点。错过低价充电的损失，是我最先从报价中扣掉的一笔钱。"
  ],
  "cl": [
    "Four hours earns 98% initial power credit under the transition rules. I favour that duration unless the same bus supports profitable fifth-hour sales across seasons or a buyer pays explicitly for the extra delivery.",
    "过渡期内，四小时电池已能获得 98% 的初始功率认定。我优先看四小时项目。第五小时要有跨季节的晚间卖电利润，或取得买方为额外交付支付的合同价。"
  ],
  "it": [
    "Sicily’s first-round premium has disappeared. Transferable contracts with firm delivery dates will fetch the best prices. Value early awards at their original rates, new 2028 capacity awards at zonal rates and MACSE separately for its dispatch terms.",
    "西西里首轮采购溢价已经消失。合同可转让、能按期交付的电站将最有议价权。早期容量合同沿用原价，2028 年新授标按分区结果估值，MACSE 按调度权安排单独定价。"
  ],
  "pjm": [
    "The 2029/30 reliability gap has more than doubled. Four-hour capacity revenue at class rates barely moved. Early delivery into constrained zones and a stronger nodal margin are the most valuable advantages. Value backstop contracts on their own award terms.",
    "2029/30 年度容量缺口翻倍，四小时电池按类别认定率折算的容量收入几乎没涨。最有价值的是提前向受限区域送电的能力和更高的节点交易净收入。后备采购按单独授标条款估值。"
  ],
  "de": [
    "Germany’s early, fee-protected two-way connections will command a premium as batteries crowd the same hours. A five-year toll alone falls short for the four-hour build. Price early dispatch and confirmed network savings separately.",
    "随着更多电池争抢同一时段，提前送电且享受网费过渡保护的双向并网权会获得溢价。五年租赁仍撑不起四小时新建项目。提前交易的收益和获确认的网费节省应分别估值。"
  ],
  "nem": [
    "I expect most new solar projects to add storage. Competition at sunset will reward dependable winter export and quick recharging. The four-hour build falls short of the fund hurdle on assumed CIS terms. I favour operating plants with signed support and a proven dispatch record.",
    "我预计新光伏项目将普遍配储。晚峰竞争会抬高冬季能稳定送电、峰间能及时补电的站点价值。按现有 CIS 假设，四小时新建仍低于基金门槛。我更看好补差条款已签、调度记录扎实的在运电站。"
  ],
  "gb": [
    "The Gate 2 Phase 2 pause increases the advantage of operating assets. I prefer transferable four-hour tolls at sites that repeatedly win dispatch during network constraints. A new build still falls short at the assumed rent and capacity payment.",
    "Gate 2 第二阶段暂停发出要约，扩大了在运资产的时间优势。我更看好租约可转让、在输电受限时持续获调的四小时电站。按现有租金和容量费假设，新建仍低于基金回报门槛。"
  ],
  "fi": [
    "Hourly FCR auctions will pressure single-product sites. I favour two-hour batteries that can also sell upward restoration reserves. A seven-year floor at half of expected receipts underpins the reference case. The 2026 annual market is a historical benchmark.",
    "逐时采购将挤压单靠常规调频的电站。我更看好同时具备向上恢复备用资格的两小时电池。参考项目以七年保底覆盖一半预期收入，2026 年度市场均摊值留作历史参照。"
  ],
  "pl": [
    "As 14.5 GWh of grant-backed projects approach delivery, I expect trading spreads to compress. The uncontracted reference build is exposed. The strongest targets can transfer their grants and retain meaningful capacity payments after aid deductions.",
    "随着补助名单中的 14.5 GWh 项目逐步投产，套利价差将承压。参考新建项目没有已确认的容量合同，受冲击最大。优先看能承接补助、扣除重复支持后仍有可观容量费的项目。"
  ],
  "jp_tokyo": [
    "New demand in Tokyo will raise charging costs first. I favour buying operating long-term awards with dependable low-cost charging. Nine hours installed supports six hours of delivery through year 20 without augmentation. Price the cash retained after contractual refunds.",
    "东京新增负荷会先抬高充电成本。我更看好能稳定取得低价电的在运长约电站。九小时装机保障第 20 年仍能履行六小时义务，按交易收益返还后留存的现金给收购定价。"
  ],
  "ercot": [
    "The best two-hour batteries will earn twice on tight winter days. Low-cost midday charging will decide which nodes can do it. At the current seven-year rent the reference project remains unattractive. I would revisit it when those trading gains reach the owner through the lease.",
    "冬季供需紧张时，最好的两小时电站能在早晚两峰各赚一轮，关键是午间补电成本。按现有七年租金，参考项目仍缺乏吸引力。能把这部分交易增收写进租约的节点值得重估。"
  ]
};
const events = [
  {
    "market": "jp_kyushu",
    "id": "jp-kyushu-ltda-expected-capacity",
    "expected": "2026-12-15",
    "source": {
      "publisher": "OCCTO",
      "url": "https://www.occto.or.jp/news/013615.html",
      "access": "opened"
    },
    "label": [
      "Japan · Kyushu · expected capacity registration closed",
      "九州预期容量登记窗口已结束"
    ],
    "note": [
      "Confirm access to charge on curtailed days before bidding.",
      "报价前核实限发时段的取电权。"
    ],
    "outcome": {
      "on": "2026-12-15",
      "text": [
        "Registration ended on 15 December. Fourth-round bids run from 19 to 26 January 2027.",
        "预期容量登记于 12 月 15 日结束。第四轮投标期为 2027 年 1 月 19 至 26 日。"
      ]
    }
  },
  {
    "market": "jp_hokkaido",
    "id": "jp-hokkaido-ltda-expected-capacity",
    "expected": "2026-12-15",
    "source": {
      "publisher": "OCCTO",
      "url": "https://www.occto.or.jp/news/013615.html",
      "access": "opened"
    },
    "label": [
      "Japan · Hokkaido · expected capacity registration closed",
      "北海道预期容量登记窗口已结束"
    ],
    "note": [
      "Test winter charging limits against the bid obligation.",
      "用冬季限充记录检验投标承诺的交付能力。"
    ],
    "outcome": {
      "on": "2026-12-15",
      "text": [
        "Registration ended on 15 December. Fourth-round bids run from 19 to 26 January 2027.",
        "预期容量登记于 12 月 15 日结束。第四轮投标期为 2027 年 1 月 19 至 26 日。"
      ]
    }
  },
  {
    "market": "pjm",
    "id": "pjm-capacity-auction-2029-30",
    "expected": "2026-12-22",
    "source": {
      "publisher": "PJM",
      "url": "https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2029-2030/2029-2030-bra-results-report.pdf",
      "access": "opened"
    },
    "label": [
      "PJM clears 2029/30 capacity at $337.83 per UCAP MW-day",
      "PJM 2029/30 年度每认可 MW 日价 337.83 美元"
    ],
    "note": [
      "Use the site’s credited MW and cleared quantity. Test backstop eligibility separately.",
      "按站点认可容量和实际中标量计费，后备采购资格单独核查。"
    ],
    "outcome": {
      "on": "2026-12-22",
      "text": [
        "PJM cleared 131,466 MW at $337.83 per UCAP MW-day. Including fixed resource commitments the gap reached 16,313 MW. Four-hour credit was 57%.",
        "PJM 成交 131,466 MW，每认可 MW 日价 337.83 美元。计入固定资源承诺后仍缺 16,313 MW，四小时储能类别认定率为 57%。"
      ]
    }
  },
  {
    "market": "gb",
    "id": "gb-commitment-fee-implementation",
    "expected": "2026-12-15",
    "source": {
      "publisher": "NESO",
      "url": "https://www.neso.energy/industry-information/codes/cusc/modifications/cmp470-introducing-oversubscribed-technologies-commitment-fee",
      "access": "opened"
    },
    "label": [
      "CMP470 implemented",
      "CMP470 已实施"
    ],
    "note": [
      "Check the activation notice, existing security and any site exemption. Gate 2 Phase 2 is a separate pause.",
      "核对启动通知、已缴担保和项目豁免。Gate 2 第二阶段要约暂停另列。"
    ],
    "outcome": {
      "on": "2026-12-15",
      "text": [
        "CMP470 took effect. A separate activation step determines which projects must post security.",
        "CMP470 已实施。担保义务另按启动通知和各项目适用条件确定。"
      ]
    }
  },
  {
    "market": "fi",
    "id": "fi-grid-priority-bill",
    "expected": "2026-12",
    "source": {
      "publisher": "Finnish Government",
      "url": "https://valtioneuvosto.fi/en/-/1410877/government-proposes-priority-procedure-for-electricity-network-connections",
      "access": "opened"
    },
    "label": [
      "Finland submits priority grid connection bill to Parliament",
      "芬兰并网优先法案已提交议会"
    ],
    "note": [
      "Follow the parliamentary vote and ask the operator where the site ranks under any transition provisions.",
      "跟踪议会表决和过渡安排，核对电网运营商确认的站点排位。"
    ],
    "outcome": {
      "on": "2026-12-10",
      "text": [
        "The government submitted its bill to Parliament. Small batteries and qualifying projects sharing connections with renewables or EV chargers would be in the top priority group.",
        "政府已向议会提交法案。小型储能以及与可再生能源或电动汽车充电设施共用接入点的合格储能项目拟列入最高优先组。"
      ]
    }
  },
  {
    "market": "nem",
    "id": "nem-exemption-guide-draft",
    "expected": "2026-12-18",
    "source": {
      "publisher": "AEMO",
      "url": "https://www.aemo.com.au/consultations/current-and-closed-consultations/guide-to-registration-exemptions-and-production-unit-classifications",
      "access": "opened"
    },
    "label": [
      "AEMO publishes draft registration exemptions guide",
      "AEMO 已公布注册豁免指南草案"
    ],
    "note": [
      "Compare final eligibility criteria with each site’s capacity and connection arrangement.",
      "按最终资格条件、站点容量和接网方式核对适用范围。"
    ],
    "outcome": {
      "on": "2026-12-18",
      "text": [
        "AEMO published its exemption draft. Submissions close on 28 January 2027 and AEMO expects the final report on 8 April.",
        "AEMO 已发布注册豁免指南草案。意见征集于 2027 年 1 月 28 日截止，最终报告预计 4 月 8 日发布。"
      ]
    }
  },
  {
    "market": "jp_tokyo",
    "id": "jp-tokyo-ltda-expected-capacity",
    "expected": "2026-12-15",
    "source": {
      "publisher": "OCCTO",
      "url": "https://www.occto.or.jp/news/013615.html",
      "access": "opened"
    },
    "label": [
      "Tokyo · expected capacity registration closed",
      "东京预期容量登记窗口已结束"
    ],
    "note": [
      "Check each site’s bid eligibility and charging limits.",
      "核对各站投标资格和取电限制。"
    ],
    "outcome": {
      "on": "2026-12-15",
      "text": [
        "The scheduled registration period ended on 15 December. Round four bids run from 19 to 26 January 2027.",
        "预期容量登记期已于 12 月 15 日结束，第四轮投标期为 2027 年 1 月 19 至 26 日。"
      ]
    }
  }
];
const reserveTransition = {
  "label": [
    "Transition tariffs for designated reserves end by 30 April 2029",
    "爱尔兰相关备用过渡费率最迟于 2029 年 4 月 30 日结束"
  ],
  "source": {
    "publisher": "SEM Committee",
    "url": "https://www.semcommittee.com/files/semcommittee/2026-12/SEM-26-080%20-%20Future%20Arrangements%20for%20System%20Services%20-%20DASSA%20Go-Live%20and%20the%20New%20Gap.pdf",
    "access": "opened"
  },
  "expected": "2029-04-30",
  "note": [
    "The 10 December decision covers FFR, POR, SOR, TOR1, TOR2 and RR. Tariffs end at DASSA launch or the long stop, whichever comes first. DASSA must launch by 1 May 2029.",
    "12 月 10 日决定适用于 FFR、POR、SOR、TOR1、TOR2 和 RR。过渡费率在日前拍卖启动或截止日两者较早时结束，拍卖最迟于 2029 年 5 月 1 日启动。"
  ]
};
const actionText = {
  'wa-cap-8h': [
    'The 2028/29 credits have been allocated. Screen minority stakes alongside a lead investor. Verify the site award, export limit and sustainable output after degradation before committing.',
    '2028/29 年度额度已分配。与主投方共同筛选少数股权机会，出资前核清本站额度、送出上限和衰减后仍能持续交付的功率。',
  ],
  'caiso-cap-4h': [
    'Price operating plants with local RA contracts on tested output, monthly delivery and deductions under the 2027 rules. Bid only if the cash retained clears the return hurdle.',
    '按 2027 年规则核对在运站的实测出力、本地容量合同逐月交付量和扣款。业主留存现金达到回报门槛，再为项目出价。',
  ],
  'gb-toll-4h': [
    'Prioritise operating assets with a transferable toll and a dispatch record. For new sites check the Gate 2 offer phase and binding energisation date while Phase 2 is paused.',
    '优先收购租约可转让、有持续获调记录的在运站。Gate 2 第二阶段要约暂停期间，核清新建项目所属批次和已锁定的送电日。',
  ],
  'ie-cap-6h': [
    'Compare four- and six-hour capacity awards and the cost of extra cells. For a long-duration bid, check two-way access when wind is constrained. Model reserve income after the tariff transition at competitive prices.',
    '比较四小时和六小时容量合同与增配电芯的成本。参与长时采购前，核实弃风时段的双向接入权。过渡费率结束后，按竞价收入评估备用服务。',
  ],
  'pt-mer-4h': [
    'Check the lot restrictions before the extended application deadline of 5 January 2027. Price shared works, missed trades and guarantee costs before the separate auction. Confirm the awarded rights and exit return before committing.',
    '申请期延至 2027 年 1 月 5 日。申请前核对各标包的限用时段，竞价前算清共用工程、损失的交易利润和保函成本。出资前核实获配权利及退出回报。',
  ],
  'it-cap-4h': [
    'Price transferable earlier awards on their original terms. Apply the 2028 zonal price and credited MW to each new award separately.',
    '早期容量合同按可转让的原授标条款定价。2028 年新授标按已公布的分区价格和实际认可功率单独估值。',
  ],
  'de-toll-4h': [
    'Screen construction-ready sites with a toll or floor. Check the final investment decision and statutory eligibility, then document transition protection with the grid operator by 31 March 2027.',
    '筛选已签租约或保底协议的可开工项目。核实最终投资决定和法定条件，2027 年 3 月 31 日前向电网运营商提交过渡保护证明。',
  ],
};
const deRisk = [
  'From 2029, grid-only batteries outside transition relief pay for contracted withdrawal capacity. Lower utilisation will raise network cost per MWh.',
  '从 2029 年起，未获过渡保护的独立接网电池按约定取电容量付费。利用率越低，每度电分摊的网费越高。',
];

// Keep the signed model, grades, play parameters and decision dates intact.
export async function marketCopyChanges({ read }) {
  const changes = [];
  for (const [market, thesis] of Object.entries(theses)) {
    const before = await read(market);
    const record = await loadMarketOutlook(market);
    const propose = (path, to, reason) => changes.push({
      market, path, to, reason, author: {kind:'analyst'},
    });
    propose('thesis', thesis, record.headline);
    if (market === 'ie') {
      const current = before.triggers.find(t=>t.id==='ie-ds3-long-stop');
      if (current?.expected !== '2027-09-30' || current.outcome) throw Error('Review the latest DS3 timetable first');
      propose('triggers.'+current.id, {...current, ...reserveTransition}, record.facts.find(f=>f.id==='dassaTiming').text);
    }
    for (const {market: key,id,expected,...update} of events) {
      if (key !== market) continue;
      const current = before.triggers.find(t=>t.id===id);
      if (!current || current.expected!==expected || current.outcome) throw Error('Event changed since review: '+id);
      propose('triggers.'+id, {...current, ...update}, update.outcome.text);
    }
    for (const [id, play] of Object.entries(before.plays ?? {})) {
      if (actionText[id]) propose('plays.'+id, {...play, action: {...play.action, text:actionText[id]}}, record.headline);
    }
    if (market === 'de') {
      for (const lens of ['strategic','infraFund','foreignFirstTimer']) {
        const old = before.verdicts[lens];
        if (!old.despite[1].includes('草案')) throw Error('Review newer German risk text first');
        propose('verdicts.'+lens, {...old, despite:deRisk}, record.facts.find(f=>f.id==='network-charges').text);
      }
    }
  }
  return changes;
}

export async function prepareMarketCopy() {
  const store = createViewStore();
  return store.prepareBatch(await marketCopyChanges(store));
}
