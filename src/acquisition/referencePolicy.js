/** Public reference assumptions, approved for indicative screening on 19 Oct 2026.
 * Source facts and house sensitivities are distinct. None is a project quote. */
export const REFERENCE_DATE = '2026-10-23';
export const REFERENCE_SOURCES = {
  life:{label:['NREL: battery life and operating-cost framework','NREL：电池寿命与运营成本框架'],url:'https://atb-archive.nrel.gov/electricity/2020/index.php?t=st'},
  queue:{label:['Berkeley Lab: connection delays and withdrawals','伯克利实验室：并网等待与项目退出'],url:'https://emp.lbl.gov/queues'},
  retirement:{label:['NYSERDA: dismantling, recycling and site restoration','NYSERDA：拆除、回收与场地恢复'],url:'https://www.nyserda.ny.gov/-/media/Project/Nyserda/Files/Programs/Clean-Energy-Siting/Decommissioning-and-End-of-Life-Considerations.pdf'},
  fx:{label:['ECB exchange rates, 16 October 2026','欧洲央行汇率，2026年10月16日'],url:'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'},
  au:{label:['Australian Taxation Office: company tax','澳大利亚税务局：公司税'],url:'https://www.ato.gov.au/tax-rates-and-codes/company-tax-rates'},
  gb:{label:['UK: corporation tax','英国：公司税'],url:'https://www.gov.uk/corporation-tax-rates'},
  de:{label:['Germany Trade & Invest: corporate taxation','德国联邦外贸与投资署：企业税'],url:'https://www.gtai.de/en/invest/investment-guide/corporate-taxation-in-germany'},
  it:{label:['Invest in Italy: IRES and IRAP','意大利投资署：所得税与地区生产税'],url:'https://www.investinitaly.gov.it/en/doing-business/taxation'},
  ie:{label:['Irish Revenue: trading-income tax','爱尔兰税务局：经营所得税'],url:'https://www.revenue.ie/en/companies-and-charities/corporation-tax-for-companies/corporation-tax/basis-of-charge.aspx'},
  pillar2:{label:['Irish Revenue: minimum tax for large groups','爱尔兰税务局：大型集团最低税'],url:'https://www.revenue.ie/en/companies-and-charities/pillar-two/index.aspx'},
  pl:{label:['Poland: corporate-income tax rates','波兰：企业所得税率'],url:'https://www.podatki.gov.pl/en/corporate-income-tax/tax-rates/'},
  ro:{label:['Romanian Tax Administration: tax code','罗马尼亚税务局：税法'],url:'https://static.anaf.ro/static/10/Anaf/legislatie/Cod_fiscal_norme_2023.htm'},
  jp:{label:['JETRO: national and local corporate taxes','日本贸易振兴机构：国家及地方企业税'],url:'https://www.jetro.go.jp/en/invest/setting_up/section3/page3.html'},
  us:{label:['IRS: corporate income tax','美国国税局：企业所得税'],url:'https://www.irs.gov/publications/p542'},
  ca:{label:['California: business tax rates','加利福尼亚州：企业税率'],url:'https://www.ftb.ca.gov/file/business/tax-rates.html'},
  tx:{label:['Texas: franchise tax','得克萨斯州：特许经营税'],url:'https://comptroller.texas.gov/taxes/franchise/'},
  on:{label:['Canada Revenue Agency: federal and Ontario corporation tax rates','加拿大税务局：联邦及安大略省企业税率'],url:'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/corporation-tax-rates.html'},
  fi:{label:['Finnish Tax Administration: company income tax','芬兰税务局：企业所得税'],url:'https://www.vero.fi/en/businesses-and-corporations/taxes-and-charges/limited-companies-and-cooperatives/income-tax/'},
  nl:{label:['Dutch corporate income tax','荷兰企业所得税'],url:'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/zakelijk/winst/vennootschapsbelasting/veranderingen-vennootschapsbelasting-2026/'},
  pt:{label:['Portuguese corporate tax schedule','葡萄牙公司税率表'],url:'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/CIRC_2R/Pages/irc87.aspx'},
  gr:{label:['Greek business tax rules','希腊企业税制'],url:'https://minfin.gov.gr/en/tax-policy/tax-guide/income-taxation/'},
  cl:{label:['Chilean general corporate tax regime','智利一般公司税制'],url:'https://www.sii.cl/destacados/renta/2026/intermediarios/regimenes_tributarios/'},
  es:{label:['Agencia Tributaria: corporate income tax','西班牙税务局：企业所得税'],url:'https://sede.agenciatributaria.gob.es/Sede/en_gb/impuesto-sobre-sociedades.html'},
  sa:{label:['ZATCA: income tax on the non-Saudi share, zakat on the Saudi share','沙特税务局：非沙特股东份额缴所得税，沙特股东份额缴天课'],url:'https://zatca.gov.sa/en/HelpCenter/FAQs/Pages/FAQ_148.aspx'},
  inflation:{label:['ECB: inflation and nominal interest rates','欧洲央行：通胀与名义利率'],url:'https://www.ecb.europa.eu/ecb-and-you/explainers/tell-me/html/nominal_and_real_interest_rates.en.html'},
  taxMethod:{label:['UK capital allowances: depreciation tax relief depends on eligibility','英国资本扣除：折旧抵税须满足适用条件'],url:'https://www.gov.uk/capital-allowances/full-expensing'},
  returnCalibration:{label:['Gore Street FY2025: valuation rates and project differences','Gore Street 2025年报：估值利率与项目差异'],url:'https://www.gsenergystoragefund.com/content/news/archive/2025/170725.asp'},
  cis:{label:['DCCEEW: project-specific CIS revenue underwriting','澳洲能源部：按项目约定的CIS收入保障'],url:'https://www.dcceew.gov.au/energy/renewable/capacity-investment-scheme/open-cis-tenders/information-for-cisa-holders'},
  reserve:{label:['Fingrid: separate yearly and hourly reserve procurement','Fingrid：年度与小时级备用市场'],url:'https://www.fingrid.fi/en/electricity-market/reserves_and_balancing/'},
  itc:{label:['IRS: clean electricity investment credit eligibility','美国国税局：清洁电力投资抵免适用条件'],url:'https://www.irs.gov/credits-deductions/clean-electricity-investment-credit'},
  bonus:{label:['EY: IRS Notice 2026-11, permanent 100% bonus depreciation for property acquired after 19 January 2025','安永：美国国税局2026-11号通知，2025年1月19日后取得资产永久100%加速折旧'],url:'https://taxnews.ey.com/news/2026-0250-irs-issues-interim-guidance-on-bonus-depreciation'},
  expensing:{label:['UK: permanent full expensing for plant and machinery','英国：机器设备永久全额费用化'],url:'https://www.gov.uk/government/publications/capital-allowances-permanent-full-expensing'},
  feoc:{label:['Foley Hoag: prohibited-foreign-entity rules for battery storage','Foley Hoag：储能禁止外国实体规则'],url:'https://foleyhoag.com/news-and-insights/blogs/energy-and-climate-counsel/2026/july/the-prohibited-foreign-entity-(or-feoc)-rules-and-battery-storage/'},
  usSupply:{label:['Latitude Media: Chinese vs US-made storage block prices, Aug 2026','Latitude Media：中国与美国产储能电池舱价格，2026年8月'],url:'https://www.latitudemedia.com/news/for-some-storage-developers-the-itc-might-not-be-worth-it-after-all/'},
  creditPrice:{label:['Crux: 2026 tax-credit transfer prices','Crux：2026年税收抵免转让价格'],url:'https://pv-magazine-usa.com/2026/08/18/clean-energy-capital-expenditures-on-track-for-180-billion-in-2026-reports-crux/'},
  ltdaIndex:{label:['OCCTO: LTDA payments corrected each year by core CPI from the year before the bid (2025 rules, p.99, p.104)','广域机关：长期脱炭素电源拍卖付款按投标前一年起的核心CPI逐年修正（2025年规则第99、104页）'],url:'https://www.occto.or.jp/assets/market-board/market/files/202509_youryou_syousaisetsumei_long.pdf'},
  bojOutlook:{label:['Bank of Japan: core CPI forecasts 2.5% FY2026, 2.4% FY2027, 2.0% FY2028; 2% target (July 2026)','日本银行：核心CPI预测2026财年2.5%、2027财年2.4%、2028财年2.0%；目标2%（2026年7月）'],url:'https://www.boj.or.jp/en/mopo/outlook/highlight/ten202607.htm'},
  leverage:{label:['Modo Energy: German battery tolls, leverage and equity returns','Modo Energy：德国储能租赁、杠杆与股权回报'],url:'https://modoenergy.com/research/germany-battery-toll-agreements-leverage-equity-returns-de'},
  equitySurvey:{label:['DLA Piper survey: storage equity return expectations','DLA Piper调研：储能股权回报预期'],url:'https://pv-magazine-usa.com/2026/06/23/storage-lenders-cap-merchant-exposure-at-60-finds-dla-piper'},
};

// [lower, upper] tax proxies applied to positive operating cash before capex.
// No depreciation, interest relief, loss offsets, subsidies or future tax cuts.
const tax=(rates,sources,extra={})=>({taxRates:rates,sourceIds:sources,...extra});
// US: 5-year MACRS with 100% bonus, written off in year one; GB: full expensing.
// Losses are used by the owner's group as they arise (analyst, 29 Oct 2026).
const US_TAX={depreciationYears:1,groupRelief:true},GB_TAX={depreciationYears:1,groupRelief:true};
/* Japan's LTDA payment is corrected each year by actual core CPI (CPI less fresh
   food) against the year before the bid, the option a bidder may choose instead of
   cost-by-cost correction (OCCTO, 2025 rules, p.99 and p.104). The forecast of that
   index is the Bank of Japan's: 2.5% FY2026, 2.4% FY2027, 2.0% FY2028, then the 2%
   target (July 2026 Outlook). From an October 2026 closing: 2.45%, 2.2%, then 2.0%.
   The same path prices Japan's costs and trading revenue. */
const JP_INFLATION={inflationRate:.02,inflationPath:[.0245,.022,.02]};
export const MARKET_REFERENCE = {
  wa:tax([.30,.30],['au'],{greenfieldYears:[49/12,61/12],rtbYears:[1,1.5]}),nem:tax([.30,.30],['au']),gb:tax([.25,.25],['gb','expensing'],GB_TAX),
  de:tax([.30,.33],['de']),it:tax([.279,.2882],['it']),
  ie:tax([.125,.15],['ie','pillar2'],{saleTaxRate:.33}),
  pl:tax([.19,.19],['pl','fx'],{currency:'PLN',unitsPerEUR:4.37}),
  ro:tax([.16,.16],['ro','fx'],{currency:'RON',unitsPerEUR:5.331,greenfieldYears:[44/12,56/12],rtbYears:[.75,1.25]}),
  jp_tokyo:tax([.3064,.35],['jp','ltdaIndex','bojOutlook'],JP_INFLATION),jp_kyushu:tax([.3064,.35],['jp','ltdaIndex','bojOutlook'],JP_INFLATION),jp_hokkaido:tax([.3064,.35],['jp','ltdaIndex','bojOutlook'],JP_INFLATION),
  pjm:tax([.21,.31],['us','bonus'],{usQueue:true,...US_TAX}),
  ercot:tax([.21,.21],['us','tx','bonus'],{usQueue:true,turnoverTax:.0075,...US_TAX}),
  caiso:tax([.279836,.279836],['us','ca','bonus'],{usQueue:true,...US_TAX}),
  fi:tax([.20,.20],['fi']),
  // Federal 15% net of abatement and reduction, plus Ontario's 11.5% general rate (CRA).
  ca_on:tax([.265,.265],['on']),
  // 25% general rate (analyst sign-off, 2026-10-29, docs/spain-registration-plan.md).
  es:tax([.25,.25],['es']),
  nl:tax([.258,.258],['nl']),
  // The Portuguese project budget already includes the works allowance.
  // Retain external grid costs and a two-year guarantee fee on the 50 MW case.
  pt:tax([.185,.185],['pt'],{contingencyIncluded:true,guaranteeFeePerMW:500000*.015*2/50}),
  gr:tax([.22,.22],['gr']),
  cl:tax([.27,.27],['cl']),
  /* 20% income tax on the non-Saudi share of profit; a Saudi owner pays 2.5% zakat
     instead. A foreign first-timer is on the 20%. The 5% dividend withholding
     tax is not modelled (gate SA-5). Engine-withheld until gate SA-1 closes. */
  sa:tax([.20,.20],['sa']),
};

export const PUBLIC_REFERENCE_CASES = [
  {id:'base',label:['Reference case','基准情景'],revenueFactor:1,opexFactor:1,
    buildFactor:1.075,gridReserve:.05,developmentShare:.03,retirementShare:.03,
    refurbishmentShare:.02,operatingAge:1,rtbYears:1.5,greenfieldYears:3,success:.65,
    usGreenfieldYears:5,usSuccess:.4,extraPremium:0,lifeYears:20,taxYears:10,reserveNet:15000},
  {id:'favourable',label:['Favourable case','较有利情景'],revenueFactor:1,opexFactor:1,
    buildFactor:1.05,gridReserve:.03,developmentShare:.02,retirementShare:.02,
    refurbishmentShare:.01,operatingAge:0,rtbYears:1,greenfieldYears:2,success:.75,
    usGreenfieldYears:4,usSuccess:.5,extraPremium:0,lifeYears:25,taxYears:10,reserveNet:30000},
];

// Preserve the original assumptions for independent research and reconciliation.
export const REFERENCE_CASES = [
  {id:'cautious',label:['Cautious case','偏保守情景'],revenueFactor:.8,opexFactor:1.1,
    buildFactor:1.15,gridReserve:.10,developmentShare:.05,retirementShare:.05,
    refurbishmentShare:.03,operatingAge:3,rtbYears:2,greenfieldYears:4,success:.5,
    usGreenfieldYears:6,usSuccess:.25,extraPremium:0,lifeYears:15,taxYears:15,reserveNet:0},
  ...PUBLIC_REFERENCE_CASES,
];

export const REFERENCE_METHOD = [
  'The base case sets the reference price. The favourable case depends on additional conditions. This comparison is not a forecast range. Check contract transfer, delays and additional funding separately.',
  '以基准情景确定参考价。较有利情景须另行满足所列条件。两者不能表示完整的价格区间，须另查合同承继、交付延误和补资风险。',
];
export const REFERENCE_NOTES = [
  ['US references price two supply cases. With the 30% storage credit (sold at $0.913 per dollar), the DC block must come from a supplier that is not a prohibited foreign entity, about $50/kWh more than a landed Chinese block. Without the credit, a Chinese block pays 40.9% US duty. Both keep the benchmark’s non-DC costs.',
   '美国参考项目设两种供应情景：取得30%储能抵免（按每美元0.913转让）须采用非受限外国实体的直流电池舱，较到岸中国产品贵约$50/kWh；不取得抵免则采用中国电池舱并承担40.9%美国关税。两者沿用基准的非直流部分成本。'],
  ['The levered return draws project debt at COD, sized on contracted cash at 1.20–1.40x and merchant cash at 2.00x, at least 60% repaid by legal maturity, capped at 60–75% of the build budget. It is tested against the investor target plus two points; the all-equity hold is tested against the target itself.',
   '杠杆回报在COD提款项目贷款：合同现金流按1.20–1.40倍、市场现金流按2.00倍覆盖测算，法定到期前至少偿还60%，上限为建设预算的60%–75%。杠杆回报对比投资者目标加2个百分点；全股权长持回报对比目标本身。'],
  ['A contract can be assumed for a conditional valuation without being verified. Auction renewals stay at risk. The two displayed cases use the market model for income and operating costs. Income schemes and evidence status are separate. A 2.5% inflation convention converts real cash flows to nominal, and every secured contract escalates at the same 2.5%. Japan follows the Bank of Japan core-CPI path (2.45%, 2.2%, then 2.0%), the index its long-term auction payments are corrected by.',
   '条件估值可以假设取得合同，但不代表合同已经核实。未来拍卖续期仍属风险收入。两种展示情景的收入与运营成本均沿用市场模型。收入条件与证据状态分别记录；2.5%通胀为平台换算假设，所有锁定合同收入同样按2.5%逐年上调。日本采用日本银行核心CPI预测路径（2.45%、2.2%、之后2.0%），即长期脱炭素电源拍卖付款的修正指数。'],
  ['Construction uses the existing equipment/EPC budget plus 5–7.5% contingency, and a 3–5% external grid allowance only when no grid contribution is specified. Greenfield development costs 2–3% of construction cost. The original construction bill is never charged again when buying an operating asset.',
   '建设沿用现有设备及施工预算，加5%–7.5%预备费；未列外部电网费用时，另预留建设费的3%–5%。绿地后续开发费按建设费的2%–3%。购买运营资产不会再扣一遍原始建设费。'],
  ['Missing retirement budgets use 2–3% of today’s construction cost, with no assumed salvage proceeds. Operating assets allow 1–2% for immediate repairs. These are house allowances; NYSERDA explains the cost items, not these percentages. Existing service costs and battery fade remain in the model; no second augmentation allowance is added.',
   '缺少退役预算时，按当前建设费的2%–3%预留，不假设回收残值；运营资产另留1%–2%接手改造费。这些比例是平台预算，NYSERDA资料说明费用范围，并未给出这些比例。模型保留既有服务费与电池衰减，不重复加扩容费用。'],
  ['Screening tax uses an assumed 85% depreciable basis, 10-year straight-line write-off, carried losses and interest deductions capped at 30% of positive operating earnings. In the US (100% bonus depreciation) and GB (full expensing) the basis is written off in year one and the owner’s group uses losses as they arise. These are house proxies, not local tax determinations. Asset sales reduce tax basis by depreciation; share purchases inherit basis. Explicit annual tax replaces the proxy. Tax credits and grants require a separate eligible-project scenario.',
   '税务初筛假设85%成本可折旧，按10年直线扣除，计亏损结转，利息扣除以正运营收益的30%为限。美国（100%加速折旧）及英国（全额费用化）首年全额扣除，亏损由投资方集团当年抵用。这些是平台代理，并非当地税务认定。资产出售的税基扣除已用折旧；股权收购承接原税基。明确的逐年税额可替代估算；税收抵免和补助须单独列明项目适用条件。'],
  ['The greenfield reference assumes land rights and a submitted grid application. The base case uses the stated completion assumptions and includes development costs. Verify the grid timetable, land rights and recovery terms separately for each asset.',
   '绿地参照假设土地权利已落实且已提交并网申请。基准估值计入开发成本和建成概率。须根据各项目文件核实并网时间、土地权利及退出时可收回的费用。'],
  ['Base and favourable operating lives are 20 and 25 years, less completed operating age. Contract expiry, continuing battery fade and the service schedule are included; no automatic renewal or extra free augmentation is assumed. A longer life is conditional on site rights, equipment performance and continued maintenance. RTB commissioning is normally 1–1.5 years; local WA/Romania pathway ranges apply.',
   '基准与较有利情景的总运营期分别为20年和25年，扣除已运行年数。计入合同到期、持续衰减和服务费，不自动续约或免费扩容。较长运营期以场地权利、设备性能和持续维护为条件。RTB通常再需1–1.5年投运；西澳及罗马尼亚沿用本地路径区间。'],
  ['Finland’s hourly reserves are not fully covered by the annual FCR-D seed. An additional net €15,000 or €30,000 per MW-year is a stated sensitivity for unused dispatch opportunity, fading with the battery. It is not a quoted Fingrid price; qualify each product and prevent simultaneous use of the same MW. CIS floor, ceiling, eligible-revenue definition and caps remain private project inputs.',
   '芬兰年度FCR-D种子值未覆盖完整小时级备用收入。平台以每MW每年额外净收入€15,000或€30,000作未利用调度机会的敏感性假设，并随电池衰减；这不是Fingrid报价，实际须逐项确认准入且避免同一MW重复出清。CIS底线、上限、合同收入定义及支付限额仍属私下项目输入。'],
];
