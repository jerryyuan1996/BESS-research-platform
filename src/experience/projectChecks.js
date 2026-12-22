// Public disclosures and analytical limits, reviewed on 22 December 2026.
// Contract-specific prices and transferable rights require the actual contract.
export const evidenceDate = '2026-12-22';
export const projectChecks = {
  it: {
    play: "it-cap-4h",
    basis: ["Price only transferable legacy capacity awards with feasible delivery. Test unawarded builds and MACSE separately.","只为可转让、能按期交付的旧容量合同定价。普通新建按无授标复算，MACSE 单独比较。"],
    condition: ["Confirm credited MW, delivery and transfer consent before valuing the legacy award. Run new sites without it.","核实计费容量、交付进度和转让同意。普通新建按无授标另算。"],
    evidence: ["The published €47,000 per credited MW-year applies to the original vintage. Verify accredited MW, the start date and assignment. MACSE purchases energy rights separately.","旧批次公布的价格为每计费 MW 每年 47,000 欧元。须查实际计费容量、起付日与转让同意。MACSE 另行采购储能权利。"],
    links: [
      [["2027 delivery auction","2027 交付年拍卖"],"https://download.terna.it/terna/Rendiconto-Esiti-Asta-Madre_2027_8dd97982c75d724.pdf#page=4"],
      [["2028 procurement notice","2028 采购公告"],"https://www.terna.it/it/sistema-elettrico/pubblicazioni/news-operatori/dettaglio/asta-madre-mercato-capacita-periodo-consegna-2028"],
    ],
  },
  wa: {
    play: "wa-cap-8h",
    basis: ["Use eight hours as the reference. Verify credits, the fixed-price election and delivery after degradation before sizing a co-investment.","以八小时为参照，取得容量额度、固定价选择与衰减交付证明后，再定联合投资份额。"],
    condition: ["Verify peak and flexible credits, fixed-price eligibility, delivery after degradation and the available minority stake.","核实峰值与灵活额度、固定价资格、衰减后可交付电量及可跟投份额。"],
    evidence: ["The state discloses a 500 MW battery. Facility credits are capped by network access. A project of this scale does not establish the eight-hour case’s fixed-price election.","州政府披露了 500 MW 电池项目。场站容量额度受网络接入量限制。该项目规模无法证明八小时参照项目已取得固定价资格。"],
    links: [
      [["State battery disclosure","州政府项目公告"],"https://www.wa.gov.au/government/media-statements/Cook%20Labor%20Government/Big-battery-key-to-Collie%27s-renewable-energy-powerhouse-transition-20260208"],
      [["Facility credits","场站容量分配"],"https://www.aemo.com.au/energy-systems/electricity/wholesale-electricity-market-wem/wa-reserve-capacity-mechanism/assignment-of-capacity-credits"],
    ],
  },
  fi: {
    play: "fi-toll-2h",
    basis: ["Verify the seven-year floor and connection first. Rebuild reserves and trading on the same feasible hourly dispatch.","先核七年保底金额和站点接入，再以逐时可成交量复核备用与交易收入。"],
    condition: ["Seek a signed floor covering at least half of expected revenue for seven years or more, outside the constrained south. Verify connection rights and reconcile hourly reserves with trading.","在南部受限区以外，优先筛选保底已签约、覆盖至少七年且不低于预期收入一半的项目。核实接网权，按逐时调度复核备用与交易。"],
    evidence: ["Two sites of 110 MW / 220 MWh and 125 MW / 250 MWh have a seven-year optimisation agreement from 2028 with a revenue floor. The floor amount is undisclosed. Domestic FCR moves entirely to hourly procurement in 2027.","两站分别为 110 MW / 220 MWh 和 125 MW / 250 MWh，优化协议自 2028 年起为期七年，含保底，金额未披露。2027 年芬兰国内 FCR 全部转向逐时采购。"],
    links: [
      [["Seven-year floor announcement","七年保底协议公告"],"https://www.statkraft.com/newsroom/news-and-stories/2026/statkraft-signs-contract-with-OX2-to-optimize-large-scale-batteries-in-finland"],
      [["Hourly procurement","逐时采购"],"https://www.fingrid.fi/en/news/news/2026/the-procurement-of-frequency-containment-reserves-will-be-focused-to-the-hourly-market-in-2027/"],
    ],
  },
  de: {
    play: "de-toll-4h",
    basis: ["A five-year toll falls short at the standard lead time. Price earlier energisation separately from construction savings.","五年租赁不足以支持常规工期。只为能够提前送电且不依赖额外降本的接网权核价。"],
    condition: ["Price a transferable connection against the verified energisation date. Keep engineering savings separate.","按可核验的送电日期给双向接网权定价，另算工程降本。"],
    evidence: ["A five-year flexibility toll covers a 300 MW project with more than 700 MWh at full build-out. Its delivery profile differs from four hours and no rent can be inferred from the term.","一份五年期灵活性租赁覆盖建成后 300 MW、超过 700 MWh 的项目。时长与四小时参照不同，仅凭租期无法确定租金。"],
    links: [
      [["Five-year toll announcement","五年租赁协议公告"],"https://www.next-kraftwerke.com/news/battery-storage-bess-ecostor"],
      [["Connection applications","并网申请"],"https://www.smard.de/page/en/topic-article/5892/221346/developments-at-tsos-and-dsos"],
    ],
  },
  ro: {
    play: "ro-mer-2h",
    basis: ["Trading falls short even with a capital grant. For operating assets, verify the floor, grant rights and purchase price.","即使假设获得建设补助，交易收入仍不足。另核在运项目的保底、补助归属和实际买价。"],
    condition: ["For an operating acquisition, verify the floor, grant transfer, repayments and seller’s price. Retain the January review.","收购在运站另核保底、补助转让、返还责任和卖价。保留一月底复核。"],
    evidence: ["A 127 MW / 254 MWh project combines revenue sharing and a minimum guarantee. The disclosed structure leaves the amount and transfer terms to be verified. The trading reference excludes this guarantee.","127 MW / 254 MWh 项目采用收益分成和最低收入保障。保底金额与转让条件待核。基准交易情景未计入该保障。"],
    links: [
      [["Minimum revenue guarantee","最低收入保障协议"],"https://gen-i.si/media/ahug0fwj/2026_02_04-gen-i-and-r-power.pdf#page=1"],
      [["State aid conditions","补助条件"],"https://ec.europa.eu/commission/presscorner/api/files/document/print/es/ip_26_524/IP_26_524_EN.pdf"],
    ],
  },
  nem: {
    play: "nem-ltda-4h",
    basis: ["A new build falls short on illustrative support terms. Price operating assets against the actual top-up and repayment provisions.","假设支持条款下，新建回报不足。取得在运站的实际补差和返还条款后再核收购价。"],
    condition: ["Price an operating site on its actual support contract, eligible revenue, top-ups, repayments and remaining term.","按在运站的实际支持合同、合格收入、补差、返还及剩余年限定价。"],
    evidence: ["The federal register separates successful projects and execution of the support agreement. Inspect the site-specific settlement schedule before counting protected income.","联邦项目表区分入选和签署支持协议。须取得单站结算附件才能确认受保护收入。"],
    links: [
      [["Federal project list","联邦入选项目表"],"https://www.dcceew.gov.au/energy/renewable/capacity-investment-scheme/closed-cis-tenders"],
      [["Contract obligations","合同责任"],"https://www.dcceew.gov.au/energy/renewable/capacity-investment-scheme/open-cis-tenders/information-for-cisa-holders"],
    ],
  },
  nl: {
    play: "nl-toll-4h",
    basis: ["Grid charges after the seven-year lease erode returns. Test a ten-year lease with clear charging, peak-fee and access provisions.","七年租约到期后的网费侵蚀回报。另谈十年租赁，写明充电费、峰值网费和限用责任。"],
    condition: ["Seek a longer lease with charging and peak fees paid by the tenant. Verify dispatch restrictions and the cost after expiry.","另谈由承租方支付充电和峰值网费的长租，核实限用免责和到期后成本。"],
    evidence: ["Financing closed on a 200 MW / 800 MWh project with a long-term fixed-price toll. Neither its rent nor a ten-year term is evidenced by the announcement. Check who pays peak network charges after expiry.","200 MW / 800 MWh 项目以长期固定价包租完成融资。公告未证实租金或十年租期。需确认到期后峰值网费由谁承担。"],
    links: [
      [["Four-hour lease announcement","四小时长租公告"],"https://return.energy/news/return-and-vattenfall-sign-long-term-agreement-for-sirius-as-project-reaches-financial-close"],
      [["Time-limited access","限时输电权"],"https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht"],
    ],
  },
  gb: {
    play: "gb-toll-4h",
    basis: ["The assumed toll and capacity fees fall short. Check the connection phase and price operating sites on remaining contracted cash flows.","假设租赁与容量费合计仍不足。分清并网批次，按在运站合同余期和可取得的实际租金估值。"],
    condition: ["Check the offer phase, energisation date and who retains capacity fees before pricing an operating toll.","先核并网要约批次、送电日期和容量费归属，再按在运站剩余租期定价。"],
    evidence: ["A 200 MW / 800 MWh Scottish site reached financial close. Check site-specific rent and capacity fees. The 18 December 2026 pause concerns Gate 2 Phase 2 offers only.","苏格兰 200 MW / 800 MWh 项目已完成融资。租金及容量费归属需向单站核实。2026 年 12 月 18 日的暂停要求仅针对 Gate 2 第二阶段要约。"],
    links: [
      [["Four-hour financial close","四小时融资公告"],"https://www.zenobe.com/news-and-events/zenobe-achieves-financial-close-on-uks-first-four-hour-duration-grid-scale-battery-in-coalburn-scotland/"],
      [["Gate 2 notice","并网改革公告"],"https://www.gov.uk/government/publications/open-letter-on-connections-reform-gate-2-phase-2-reset"],
    ],
  },
  gr: {
    play: "gr-mer-4h",
    basis: ["An unsubsidised build falls short. For an awarded asset, value only transferable support and receipts net of clawbacks.","无补助新建回报不足。收购已中标项目时，只计可转让的剩余支持和扣除返还后的净回款。"],
    condition: ["Reprice an operating winner using transferable support net of settlement adjustments, clawbacks and the asking price.","在运中标站按剩余支持期、结算调整和返还后净收入，结合卖方报价重算。"],
    evidence: ["A 50 MW / 200 MWh station is in operation. Its commissioning confirms technical delivery. Awarded support is subject to eligibility and settlement adjustments.","50 MW / 200 MWh 电站投运，印证了四小时交付能力。中标支持还需核实资格、结算调整与返还。"],
    links: [
      [["Four-hour commissioning","四小时投运公告"],"https://www.ppcgroup.com/media/3lzhvsuk/press-release-ppc-group-greeces-first-four-hour-battery.pdf#page=1"],
      [["Aid settlement","支持结算规则"],"https://ec.europa.eu/competition/state_aid/cases1/202240/SA_64736_400E7A83-0000-C599-B417-2392BF680950_60_1.pdf#page=17"],
    ],
  },
  caiso: {
    play: "caiso-cap-4h",
    basis: ["Verify monthly deliverability and deductions. Reprice a contracted operating asset using its remaining term and the seller’s price.","按月核实可交付容量和扣款。对已签约在运站，以合同余期和卖方报价另算股权回报。"],
    condition: ["Check monthly qualifying MW, local deliverability, availability penalties and trading rights before bidding for an operating asset.","收购在运站前，逐月核实认可容量、本地交付能力、扣款和交易权。"],
    evidence: ["A 25 MW / 100 MWh co-located battery has a separate monthly storage charge in the buyer’s record. This does not establish a standalone resource adequacy rate or qualifying MW.","采购方文件就共址 25 MW / 100 MWh 电池单列月度储能费用。独立站的资源充裕度单价和认可容量仍须核实。"],
    links: [
      [["Buyer contract record","采购方合同记录"],"https://files.cleanpoweralliance.org/uploads/2020/08/090320-CPA-Board-of-Directors-Agenda-Packet.pdf#page=44"],
      [["Capacity accreditation","容量认证方法"],"https://www.cpuc.ca.gov/-/media/cpuc-website/divisions/energy-division/documents/resource-adequacy-homepage/resource-adequacy-compliance-materials/guides-and-resources/adopted-qc-methodology-manual-2026.pdf#page=3"],
    ],
  },
  jp_kyushu: {
    play: "jp-kyushu-ltda-6h",
    basis: ["New-build returns fall short even with an award. In Kyushu, check charging access during curtailment and price net receipts after rebates.","长期授标下新建仍不达标。九州先核限发时段能否充电，再按返还后的收入核收购价。"],
    condition: ["For an awarded operating site, verify import rights during curtailment and deduct revenue rebates before pricing.","收购中标在运站前，核实限发时段的充电权，扣除交易收益返还后再定价。"],
    evidence: ["Match the awarded unit and contracted delivery to the Kyushu connection queue. Only usable charging hours support energy delivery.","将中标机组和履约要求与九州接入队列逐项核对。交付能力取决于实际可充电时段。"],
    links: [
      [["National award register","全国中标清单"],"https://www.occto.or.jp/various/capacity-market/jitsujukyukanren/2025_boshuyoukou_long.html"],
      [["Regional grid review","区域电网复核"],"https://www.occto.or.jp/news/013048.html"],
    ],
  },
  jp_tokyo: {
    play: "jp-tokyo-ltda-6h",
    basis: ["New-build returns fall short even with an award. In Tokyo, value operating sites using realised load, connection dates and delivery costs.","长期授标下新建仍不达标。东京按实际新增负荷、接网工期和履约成本核定在运价值。"],
    condition: ["Use actual load connections and reinforcement costs to price remaining net contracted receipts after rebates.","按实际负荷接入与增容成本折现剩余合同净回款，先扣除交易收益返还。"],
    evidence: ["Check the awarded unit, payable capacity and rebates against the Tokyo grid plan. Load applications alone do not establish a commissioning date or a net annual fee.","逐站核对授标、付费容量和收益返还，再与东京电网计划比对。用电申请量无法证明投产日期或年度净回款。"],
    links: [
      [["National award register","全国中标清单"],"https://www.occto.or.jp/various/capacity-market/jitsujukyukanren/2025_boshuyoukou_long.html"],
      [["Curtailment outlook","限发预测"],"https://www.tepco.co.jp/pg/consignment/access/pdf/smitoshi_2026.pdf"],
    ],
  },
  jp_hokkaido: {
    play: "jp-hokkaido-ltda-6h",
    basis: ["New-build returns fall short even with an award. In Hokkaido, check charging windows and reinforcement dates against the six-hour obligation.","长期授标下新建仍不达标。北海道要单独核定可充电时段和增容工期，再检验六小时交付。"],
    condition: ["Test the six-hour obligation against charging controls, reinforcement dates and degradation before pricing an operating site.","在运站按充电控制、增容日期与衰减检验六小时交付，再核收购价。"],
    evidence: ["Reconcile awarded capacity with local charging controls and the connection study. A discharge right alone cannot demonstrate a six-hour delivery.","按场站充电控制与接网研究复核中标容量。仅有放电权无法证明六小时履约能力。"],
    links: [
      [["National award register","全国中标清单"],"https://www.occto.or.jp/various/capacity-market/jitsujukyukanren/2025_boshuyoukou_long.html"],
      [["Charging controls","充电控制"],"https://www.hepco.co.jp/network/info/info2026/1253223_2078.html"],
    ],
  },
  pl: {
    play: "pl-grant-4h",
    basis: ["Value grant and capacity awards by vintage. Deduct overlapping support and clawbacks before combining payments.","补助项目和容量合同按批次分别估值。两者合并前，先扣除重复支持和需返还金额。"],
    condition: ["Obtain grant payment and transfer records. Deduct overlapping support before combining a capacity award. Retain the January review.","核实补助到账和转让批文，叠加容量合同时扣除重复支持。保留一月底复核。"],
    evidence: ["A project reports a 137.925 MW capacity obligation for 17 years from delivery year 2029. Model certified MW and deductions for overlapping aid by vintage.","一项目披露自 2029 交付年起承担 137.925 MW、为期 17 年的容量义务。应按批次核定认可容量和重复补助抵减。"],
    links: [
      [["Capacity contract disclosure","容量合同公告"],"https://www.gkpge.pl/en/for-investors/current-reports/signing-of-the-agreement-for-construction-of-an-energy-storage-facility-in-zarnowiec"],
      [["Support programme","补助计划"],"https://www.gov.pl/web/klimat/inwestujemy-w-wielkoskalowe-magazyny-energii"],
    ],
  },
  cl: {
    play: "cl-mer-4h",
    basis: ["Verify same-node spreads, accredited capacity and currency protection. Value offtake separately to avoid counting energy and capacity twice.","先核同一母线的实际价差、功率核定和美元保护。长期承购另算，避免重复计入交易与功率收入。"],
    condition: ["Reconcile energy and accredited power at the same bus. For long-term offtake, identify exactly which receipts transfer.","逐母线核对电量与核定功率。另查长期承购覆盖的收入、偏差责任与汇率保护。"],
    evidence: ["A standalone 200 MW, four-hour battery has a fifteen-year agreement to shift energy. The public notice leaves price, currency protection and power settlement rights unverified.","一座独立 200 MW 四小时电池签有十五年移峰协议。公告无法确认合同价格、汇率保护与功率结算权归属。"],
    links: [
      [["Fifteen-year offtake","十五年承购公告"],"https://atlasrenewableenergy.com/news-and-insights/atlas-renewable-energy-and-copecs-energy-storage-deal-ushers-new-era-for-latin-americas-grid-transformation/"],
      [["Preliminary accreditation","初步功率核定"],"https://www.coordinador.cl/mercados/documentos/potencia-de-suficiencia/calculo-preliminar-de-potencia-de-suficiencia/2026-calculo-preliminar-de-potencia-de-suficiencia/"],
    ],
  },
  ie: {
    play: "ie-cap-6h",
    basis: ["The six-hour case falls short. Price capacity awards, long-duration procurement and transitional system services on their own terms.","六小时参考项目仍未达标。按各自期限分开估算容量授标、长时采购和过渡期系统服务。"],
    condition: ["Compare the additional energy cost and net capacity payments from extending an existing battery. Verify transitional service rights.","核对现有电池延长时长的增量成本和容量净回款，另查过渡期服务资格。"],
    evidence: ["An operator discloses over 300 MW of two-hour storage across five sites. Extending those assets requires separate capex. Transitional reserve tariffs end at DASSA launch or 30 April 2029, whichever comes first.","运营方披露五站共超过 300 MW 两小时储能。延长时长须另计造价。相关备用过渡费率于日前拍卖启动或 2029 年 4 月 30 日两者较早时截止。"],
    links: [
      [["Operating fleet","在运组合公告"],"https://esb.ie/what-we-do/generation-and-trading/battery-storage"],
      [["Service transition","服务过渡决定"],"https://www.semcommittee.com/files/semcommittee/2026-12/SEM-26-080%20-%20Future%20Arrangements%20for%20System%20Services%20-%20DASSA%20Go-Live%20and%20the%20New%20Gap.pdf"],
    ],
  },
  pt: {
    play: "pt-mer-4h",
    basis: ["Restricted access provides no revenue floor. Verify import and export windows, guarantees and co-location savings before paying a premium.","受限接入没有提供保底。查清双向可用时段、保函和共址节约前，不付接网权溢价。"],
    condition: ["Price the actual charging windows, collateral and shared works of a co-located site before paying for access.","核清可充放电窗口、担保占用和共址工程节约，再判断接入权溢价。"],
    evidence: ["A 30 MW / 120 MWh battery shares a solar connection. Verify usable import and export windows before applying any savings to an independent site.","30 MW / 120 MWh 电池与光伏共用接入点。将节约额用于独立项目之前，先核实双向可用窗口。"],
    links: [
      [["Shared connection project","共址接网项目公告"],"https://edp.com/en/innovation/innovation-projects/bess-cerca-co-located-energy-storage-project"],
      [["Access terms","接网条款"],"https://www.omip.pt/sites/default/files/2026-10/caderno-de-encargos_armazenamento-autonomo.pdf#page=8"],
    ],
  },
  pjm: {
    play: "pjm-cap-4h",
    basis: ["Match prices and accreditation to the delivery year. Verify results and project eligibility before pricing interconnection or backstop opportunities.","容量价格和认证量按交付年核算。待新一轮结果与项目资格可核，再给接网和后备采购机会定价。"],
    condition: ["Verify the delivery year’s accreditation and price, then check surplus interconnection rights and backstop eligibility separately.","按交付年核实认证量和成交价，另查富余接入权与后备采购资格。"],
    evidence: ["Existing interconnection surplus requires its own service review. Match each awarded MW to the delivery year and applicable accreditation. Price backstop payments only once awarded.","复用富余接入需要独立审查。按交付年和认证系数核对实际中标容量，后备采购在获配后再计价。"],
    links: [
      [["Surplus access requests","富余接入申请清单"],"https://www.pjm.com/planning/service-requests/non-cycle-study-request/surplus-interconnection-service-requests"],
      [["Auction calendar","拍卖日程"],"https://insidelines.pjm.com/pjm-capacity-auction-for-2029-2030-delivery-year-opens/"],
    ],
  },
  ercot: {
    play: "ercot-toll-2h",
    basis: ["At the assumed toll, leveraged and year-five sale returns are negative. Reopen only with materially better executable terms.","按现有租金，杠杆与第五年出售回报均为负。取得足以改变结果的可执行条款后再评估。"],
    condition: ["Reopen only with an executable toll and evidence of better net trading margins or connection costs at the node.","取得可执行租约及节点净交易收益或接网成本改善的证据后再评估。"],
    evidence: ["A seven-year swap covers 120 MW of a 160 MW / 320 MWh battery. A partial financial hedge cannot establish an executable whole-site toll.","160 MW / 320 MWh 电站的七年互换覆盖 120 MW。部分金融对冲无法证明全站租金报价。"],
    links: [
      [["Seven-year swap","七年互换协议公告"],"https://www.axpo.com/us/en/media-releases/smt-energy-and-axpo-partner-on-seven-year-battery-storage-swap-a.html"],
      [["Market monitoring","市场监测报告"],"https://www.potomaceconomics.com/wp-content/uploads/2026/06/2025-State-of-the-Market-Report-for-ERCOT.pdf"],
    ],
  },
  ca_on: {
    play: null,
    basis: ["Use first-window eight-hour awards as a reference. Reprice the next window for payable MW, tax credits, delivery dates and deductions.","首轮八小时合同仅作参照。新窗口按实际付费容量、抵免、交付期和合同扣款重算。"],
    condition: ["Reprice a signed award on its actual payable business days, deductions, tax eligibility and delivery deadline.","已签约项目按实际付费工作日、扣款、抵免资格和交付期限重估。"],
    evidence: ["The first window reports individual capacity prices per MW-business day. Verify payable days, deductions and the tax credit for the site. Later windows have separate delivery terms.","首轮清单按 MW 和工作日逐项目列价。查验实际付费天数、扣款和抵免资格，后续窗口另核交付条件。"],
    links: [
      [["Individual award prices","逐项目成交表"],"https://www.ieso.ca/-/media/Files/IESO/Document-Library/long-term-rfp/capacity/LT2c-1-20260702-Public-Result-Table-With-Individual-Prices.pdf"],
      [["Credit eligibility","抵免资格"],"https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/business-tax-credits/clean-economy-itc/clean-technology-itc/about-ct-itc.html"],
    ],
  },
  sa: {
    play: null,
    basis: ["Procurement merits further research. Equity returns require a service-fee schedule, indexation and availability deductions.","采购进展支持继续研究。取得服务费、调价和扣款表后才能估算股东回报。"],
    condition: ["Obtain the service tariff, indexation, dispatch and augmentation obligations before valuing a consortium interest.","取得服务费、调价公式、调度与补容责任后再核算联合体权益。"],
    evidence: ["Four agreements cover 2 GW / 8 GWh. The unit service fee and deductions remain undisclosed. A financing amount alone cannot determine equity returns.","首批四份协议共 2 GW / 8 GWh，服务单价及扣款未披露。融资规模无法推算股东回报。"],
    links: [
      [["Signed procurement notice","签约公告"],"https://my.gov.sa/en/news/2838823"],
      [["Issuer disclosure","发行人公告"],"https://www.saudiexchange.sa/wps/portal/saudiexchange/newsandreports/issuer-news/issuer-announcements/issuer-announcements-details/?anCat=1&anId=97727&cs=2082&locale=en"],
    ],
  },
  es: {
    play: null,
    basis: ["The four-hour trading case excludes grants and future capacity fees. Price approved aid and secured connections separately.","四小时交易对照不计补助和未来容量费。对已有批文和接网权的项目单独核价。"],
    condition: ["Verify the grant recipient, release conditions and connection rights. Value aid only in that project.","按受益人、放款条件与接网权核实补助，仅在符合条件的项目中另算。"],
    evidence: ["The ministry allocated €56 million across three projects. Verify the site and disbursement conditions. The trading case excludes public aid and future capacity payments.","政府向三个项目分配 5,600 万欧元。须核实受益场站和拨款条件。交易参照不计公共补助及未来容量费。"],
    links: [
      [["Grant decision","补助决定"],"https://www.miteco.gob.es/es/prensa/ultimas-noticias/2026/noviembre/el-miteco-adjudica-56-millones-a-tres-nuevos-proyectos-de-almace.html"],
      [["Support rules","资助规则"],"https://www.boe.es/eli/es/o/2026/09/15/ted966"],
    ],
  },
};
