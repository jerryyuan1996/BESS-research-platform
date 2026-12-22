/* ---------------------------------------------------------------------------
   AUTHORITY — who is allowed to change what.

   This file is the single definition of the boundary between automation and
   analyst judgement. Nothing else in the codebase may decide that a value is
   machine-writable; everything asks here.

   Since 2026-11-11: observations publish automatically after validation;
   judgement and strategy require an explicit analyst decision. Rule and model
   proposals remain valid, but have no live write authority. Methodology cannot
   be proposed by automation. Historical machine-authored records remain valid.

   Layering: this module imports only schema and assumption constants. No DOM, no
   market module, no ETL code. Both the browser app and the Node ETL import it,
   which is the point — one definition, enforced on both sides.
   --------------------------------------------------------------------------- */

/**
 * Authority classes, ordered from most to least machine-writable.
 */
export const AUTHORITY = {
  /** Fetched from a public source. Machine writes freely; publishes after validation. */
  OBSERVED: 'observed',

  /** Deterministic function of observed data. Machine computes; publishes after validation. */
  DERIVED: 'derived',

  /** Canonical name for a deterministic metric whose inputs are all observed. */
  DERIVED_OBSERVED: 'derived-observed',

  /** A pathway or projection published by an official body, preserving its vintage and scenario. */
  OFFICIAL_FORECAST: 'official-forecast',

  /** A forward series approved by the analyst; automation may recompute but not redefine it. */
  ANALYST_SCENARIO: 'analyst-scenario',

  /** Synthetic data used only to demonstrate a component; never an investment input. */
  ILLUSTRATIVE_SEED: 'illustrative-seed',

  /**
   * An analyst-set assumption that a public observation bears on.
   * Machine may PROPOSE a change with evidence. Machine may never apply one.
   */
  ANALYST: 'analyst',

  /**
   * Methodology, scoring, conclusions, thesis, house view.
   * Machine may not write and may not propose. There is no observation that
   * settles these, so an automated proposal would be a machine opinion.
   */
  METHODOLOGY: 'methodology',

  /**
   * Judgement held in the view store: a grade, a verdict, the thesis, a
   * trigger. A machine author may propose it — through the view writer, inside
   * the rights its kind has, and only past the validation gate. This class
   * says the content is the kind a machine may propose; view/schema/view.mjs
   * says which machine, which field, and on what evidence.
   */
  VIEW: 'view',

  /** Identity and presentation: ids, slugs, flags, colours, locales. Human-set, not a judgement. */
  CONFIG: 'config',
};

/**
 * Classes automation is permitted to write directly: what it observed, what
 * it computed from that, and published official forecasts. Never the view.
 */
export const MACHINE_WRITABLE = new Set([
  AUTHORITY.OBSERVED,
  AUTHORITY.DERIVED,
  AUTHORITY.DERIVED_OBSERVED,
  AUTHORITY.OFFICIAL_FORECAST,

]);

/**
 * The sections of a market view, classified. All four are VIEW.
 *
 * The analyst's held layer (`grades.<dimension>.held`) is not a section and is
 * not VIEW: it is his own judgement, written by him alone, and the view schema
 * answers for it from a list that does not grow.
 */
export const VIEW_AUTHORITY = {
  grades: AUTHORITY.VIEW,
  verdicts: AUTHORITY.VIEW,
  thesis: AUTHORITY.VIEW,
  triggers: AUTHORITY.VIEW,
  /* The designs worth an investor's attention (governance/plays.js). Judgement,
     so class VIEW; but no machine author has a right to it yet — AUTHOR_RIGHTS
     in view/schema/view.mjs gives plays to the analyst alone (plan of
     2026-10-16, decision 2). */
  plays: AUTHORITY.VIEW,
};

/**
 * METHODOLOGY, BY NAME. What no machine author may write or propose, ever, and
 * the module that holds each. Every one of these is under src/ or is the view
 * schema itself, none of which the ETL or the view writer can write, and none
 * of them has a spelling as a view-store path — tests/governance.test.js
 * asserts both, for every entry.
 *
 * The list exists so that "methodology" is something a reader can check
 * rather than a word. Adding a methodology constant means adding it here.
 */
export const METHODOLOGY_SURFACES = [
  { id: 'archetype-weights',  module: 'src/governance/archetypes.js',    what: ['Each investor\'s dimension weights and pillar weights', '各类投资者的维度权重与支柱权重'] },
  { id: 'archetype-reads',    module: 'src/governance/archetypes.js',    what: ['How each investor reads a grade, including its knock-outs', '各类投资者对评分的解读，含否决项'] },
  { id: 'archetype-limits',   module: 'src/governance/archetypes.js',    what: ['Each investor\'s limits on cheque, capital at risk and time', '各类投资者在单笔出资、风险资本与时间上的限额'] },
  { id: 'score-bands',        module: 'src/governance/archetypes.js',    what: ['The score bands a verdict is checked against', '用于核对结论的评分区间'] },
  { id: 'grade-anchors',      module: 'src/governance/investability.js', what: ['The five anchors that define each grade', '定义每一档评分的五条锚定标准'] },
  { id: 'verdict-vocabulary', module: 'src/governance/investability.js', what: ['The dimensions, pillars and six verdict words', '评估维度、支柱与六个结论用词'] },
  { id: 'discount-rates',     module: 'src/comparison/assumptions.js',   what: ['Discount rates, exit yields, asset life and the comparison window', '折现率、退出收益率、资产寿命与比较期'] },
  { id: 'sponsor-position',   module: 'src/comparison/sponsorAssumptions.js', what: ['The sponsor\'s buying and cost-of-capital position', '投资方的采购与资金成本立场'] },
  { id: 'design-fit',         module: 'src/comparison/designFit.js',      what: ['How the best route and duration are chosen: the objective, the band and the test a duration floor must pass', '如何选出最佳路径与时长：目标、区间，以及时长下限须通过的检验'] },
  { id: 'drift-thresholds',   module: 'src/governance/materiality.js',   what: ['When drift counts as material', '偏离何时算作重大'] },
  { id: 'automation-limits',  module: 'src/governance/automation.js',    what: ['How far one machine run may move the view', '单次自动运行可改动观点的幅度'] },
  { id: 'authority',          module: 'src/governance/authority.js',     what: ['Who may change what — this file', '谁可以改什么——即本文件'] },
  { id: 'view-schema',        module: 'view/schema/view.mjs',            what: ['Which author may write which field of the view', '哪类作者可以写观点库的哪个字段'] },
  { id: 'scout-roster',       module: 'src/governance/scout.js',         what: ['Which markets have a scout card, and the limits a card and a scout run live under', '哪些市场设有观察卡片，以及卡片与单次观察运行所受的限制'] },
  { id: 'scout-sources',      module: 'src/scout/sources.js',            what: ['The pages the agent may read for each scout market', '智能体可为各观察市场读取的页面清单'] },
  { id: 'scout-schema',       module: 'view/schema/scout.mjs',           what: ['Which author may write which part of a scout card', '哪类作者可以写观察卡片的哪个部分'] },
  { id: 'briefing-rules',     module: 'src/governance/briefing.js',      what: ['How the briefing tiers calls, flags a call against its economics, rates evidence and decides what counts as a change', '简报如何划分结论层级、对照经济性标记结论、评估证据强度，以及何为变化'] },
  { id: 'news-tags',          module: 'src/governance/newsTags.js',      what: ['Which terms tag a headline to a market, and so which headlines reach the briefing', '哪些词语将新闻标题归入某个市场，从而决定哪些新闻进入简报'] },
];

/**
 * The sections of a SCOUT CARD a machine may write, through the same writer
 * and a gate of their own (view/schema/scout.mjs). `checked`, the analyst's
 * record of his spot-check, is not here and so fails closed.
 */
export const SCOUT_AUTHORITY = {
  facts: AUTHORITY.VIEW,
  grades: AUTHORITY.VIEW,
  verdicts: AUTHORITY.VIEW,
  triggers: AUTHORITY.VIEW,
  returnSignal: AUTHORITY.VIEW,
};

/** Classes automation may raise a pull request against. */
export const MACHINE_PROPOSABLE = new Set([AUTHORITY.ANALYST, AUTHORITY.VIEW]);

/**
 * Every field of the market comparison interface, classified.
 *
 * Keyed by the dotted path within a market's `comparison` object. The registry
 * is exhaustive by test: tests/governance.test.js asserts that every key present
 * in every market's comparison interface appears here, so a new field cannot
 * reach production unclassified. Add the field here in the same commit that adds
 * it to a market, and think about which class it belongs to — that is the whole
 * mechanism.
 */
export const COMPARISON_AUTHORITY = {
  // ---- archetype: the modelled reference asset -----------------------------
  // A choice of what to model, not an observation of the market.
  'archetype.powerMW': AUTHORITY.METHODOLOGY,
  'archetype.durationHours': AUTHORITY.METHODOLOGY,

  // ---- durationResponse: how the market pays for the next hour -------------
  /* The design-fit sweep's inputs (src/comparison/designFit.js), approved with
     docs/duration-and-route-fit-plan.md on 2026-10-15 (§5 there).

     The CURVES are ANALYST. A de-rating table is published by the auction body
     and a capture curve is what a price feed measures (Part B of the plan), so
     both are observations the ETL may one day propose against, and never apply.
     The opex share has no published counterpart and is ANALYST by necessity.

     The GRID is METHODOLOGY: which durations are worth asking about is a choice
     of what to model, exactly like the archetype it must contain. So are the
     basis labels, because they are statements about evidence — a machine must
     not be able to upgrade a seed to "published" by writing a word.

     Route rules have their own leaf rule below. */
  'durationResponse.hours': AUTHORITY.METHODOLOGY,
  'durationResponse.capacityDerating': AUTHORITY.ANALYST,
  // Forward money curves are protected like economics.auctionRenewalCurve.
  'durationResponse.auctionRenewalCurves': AUTHORITY.METHODOLOGY,
  'durationResponse.auctionRenewalCurves.4': AUTHORITY.METHODOLOGY,
  'durationResponse.auctionRenewalCurves.6': AUTHORITY.METHODOLOGY,
  'durationResponse.auctionRenewalCurves.8': AUTHORITY.METHODOLOGY,
  'durationResponse.auctionRenewalCurves.10': AUTHORITY.METHODOLOGY,
  'durationResponse.capacityDeratingBasis': AUTHORITY.METHODOLOGY,
  'durationResponse.merchantCapture': AUTHORITY.ANALYST,
  'durationResponse.merchantCaptureBasis': AUTHORITY.METHODOLOGY,
  'durationResponse.opexEnergyShare': AUTHORITY.ANALYST,
  'durationResponse.note': AUTHORITY.METHODOLOGY,

  // ---- capabilities: what mechanisms this market offers --------------------
  // Reads like a fact but is not one. "Tolling precedent exists in GB" is a
  // judgement about whether observed deals establish a precedent worth modelling.
  'capabilities.capacityMarket': AUTHORITY.ANALYST,
  'capabilities.merchant': AUTHORITY.ANALYST,
  'capabilities.ancillaryServices': AUTHORITY.ANALYST,
  'capabilities.tolling': AUTHORITY.ANALYST,
  'capabilities.longTermAward': AUTHORITY.ANALYST,

  // ---- economics: assumptions, several with public observable counterparts --
  'economics.capexPerMW': AUTHORITY.ANALYST,
  'economics.screenedBuildCost': AUTHORITY.METHODOLOGY,
  'economics.unleasedGridDeltaPerMW': AUTHORITY.ANALYST,
  'economics.atRiskPowerPerMW': AUTHORITY.ANALYST_SCENARIO,
  'economics.transitionYears': AUTHORITY.ANALYST_SCENARIO,
  'economics.opexPerMW': AUTHORITY.ANALYST,

  /* The supplier quotation (src/comparison/supplierQuote.js, 2026-10-17). The
     quoted share of capex, which the sponsor multiplier leaves alone, and the
     service package's yearly schedule. Practitioner evidence the analyst
     supplied: an assumption, and only he may change it. */
  'economics.capexQuotedPerMW': AUTHORITY.ANALYST,
  'economics.serviceSchedulePerMW': AUTHORITY.ANALYST,

  /* A TSO's published connection charge applied to the archetype (Finland,
     2026-10-30). The tariff is public, but which tariff an archetype takes —
     substation or line, one fee or two — is a modelling choice, so the
     analyst owns it. */
  'economics.gridContributionPerMW': AUTHORITY.ANALYST,

  /* ---- capital structure -------------------------------------------------
     The component stack is ANALYST rather than DERIVED even though it is
     currently generated from a share model. The shares are a placeholder for
     evidence that does not exist yet (gate G24), and the moment a market gets a
     real component quotation it will be written here directly — classifying it
     DERIVED would say the platform can recompute it, which it cannot.

     A statutory VAT rate is a public fact and it is still ANALYST here, which
     looks wrong for a second and then does not: the comparison interface is not
     a machine-writable surface at all. The ETL writes to `public/data/public/`
     and nowhere else, so a field's class in this table says who may propose a
     change to it, not whether the underlying number is observable. Whether VAT
     is recoverable, and how long the refund takes, are positions on a project's
     tax structuring and would be analyst judgements in any case. */
  'economics.capexStack.dcBlockPerKWh': AUTHORITY.ANALYST,
  'economics.capexStack.dcBlockQuoted': AUTHORITY.ANALYST,
  'economics.capexStack.pcsPerMW': AUTHORITY.ANALYST,
  'economics.capexStack.transformerHvPerMW': AUTHORITY.ANALYST,
  'economics.capexStack.bopPerMW': AUTHORITY.ANALYST,
  'economics.capexStack.bopPerKWh': AUTHORITY.ANALYST,
  'economics.capexStack.epcPct': AUTHORITY.ANALYST,
  'economics.capexStack.connectionFeePerMW': AUTHORITY.ANALYST,
  'economics.capexStack.dutyPct': AUTHORITY.ANALYST,
  'economics.capexStack.otherPerMW': AUTHORITY.ANALYST,

  'economics.vatPct': AUTHORITY.ANALYST,
  'economics.vatRecoverable': AUTHORITY.ANALYST,
  'economics.vatLagMonths': AUTHORITY.ANALYST,

  /* Development cost and the premium paid over it are the two inputs on this
     platform with no public counterpart anywhere — an RTB trade is a private
     bilateral. They are ANALYST by necessity, not by preference. Gate G25. */
  'economics.devCostPct': AUTHORITY.ANALYST,
  'economics.rtbPremiumPct': AUTHORITY.ANALYST,

  /* Build programme. Observable in principle from a proponent's own schedule,
     but what the model needs is the programme for the archetype rather than for
     any one project, so it stays a judgement. */
  'economics.constructionMonths': AUTHORITY.ANALYST,

  // Capacity revenue. Auction clearing prices and de-rating factors are
  // published, so drift here is evidence-backed and proposable.
  //
  // `contracted` is now DERIVED from `capacity` in every market that declares
  // one — it stays ANALYST because a market may still assert it directly, and
  // because failing open on a revenue line would be the wrong default. What
  // changed is that the two things that actually move are separately visible:
  // Poland's clearing price rose 76% while its de-rating factor fell 79%, and a
  // fused number could report neither.
  'economics.contracted': AUTHORITY.ANALYST,
  'economics.contractYears': AUTHORITY.ANALYST,
  'economics.securedContracted': AUTHORITY.ANALYST,
  'economics.securedContractYears': AUTHORITY.ANALYST,

  // The capacity line's components. A clearing price is published by the
  // auction body; a de-rating factor is published alongside it. Both are exactly
  // the kind of observation the ETL exists to notice.
  'economics.capacity.price': AUTHORITY.ANALYST,
  'economics.capacity.derating': AUTHORITY.ANALYST,
  'economics.capacity.fxToMarket': AUTHORITY.ANALYST,
  'economics.capacity.deliveryYear': AUTHORITY.ANALYST,
  // Which auction a price came from, and what units it is in, describe the
  // observation rather than being one.
  'economics.capacity.unit': AUTHORITY.CONFIG,
  'economics.capacity.priceCurrency': AUTHORITY.CONFIG,
  'economics.capacity.auction': AUTHORITY.METHODOLOGY,
  'economics.capacity.source': AUTHORITY.METHODOLOGY,
  'economics.capacity.note': AUTHORITY.METHODOLOGY,

  // The step-down after contract expiry is a forward assumption with no
  // observable counterpart — nobody publishes what a battery earns in year 16.
  'economics.postFactor': AUTHORITY.METHODOLOGY,

  // Merchant revenue. Wholesale price series are observable; the translation
  // into an achieved annual figure is an assumption informed by them.
  'economics.merchGross': AUTHORITY.ANALYST,
  'economics.merchantNetOfFee': AUTHORITY.ANALYST,
  'economics.services': AUTHORITY.ANALYST,

  // Commercial terms. Not published anywhere; a machine cannot observe them.
  'economics.feePct': AUTHORITY.ANALYST,
  'economics.toll': AUTHORITY.ANALYST,
  'economics.tollYears': AUTHORITY.ANALYST,

  // How a toll interacts with the rest of the stack is a reading of the deal
  // structure, not a term. Drax/Fidra leaves Capacity Market revenue with the
  // owner; whether that generalises to "the GB toll" is a judgement.
  'economics.tollAdditiveWithCapacity': AUTHORITY.METHODOLOGY,
  'economics.tollRevertsToMerchant': AUTHORITY.METHODOLOGY,
  /* A toll that is a floor: the owner keeps market revenue above it
     (src/comparison/engine.js). How the route is modelled, like the two above. */
  'economics.tollIsFloor': AUTHORITY.METHODOLOGY,

  // The services decay curve. Not an assumption about a value — an assumption
  // about a REGIME, calibrated on another market's history. No feed implies it,
  // and no observation of today's DS3 rate settles what FASS will clear at, so
  // automation may neither write nor propose it. It is a forward case a human
  // approved: ANALYST_SCENARIO is exactly that class.
  'economics.servicesCurve': AUTHORITY.ANALYST_SCENARIO,
  'economics.servicesNote': AUTHORITY.METHODOLOGY,
  /* The arbitrage line's dated path: the same class as servicesCurve. It is
     fitted on one market's observed compression and applied to another's
     fleet path, which is a forward case a human approved
     (docs/merchant-lines-plan-2026-10.md). */
  'economics.merchantCurve': AUTHORITY.ANALYST_SCENARIO,
  'economics.merchantCurveBasis.yearOne': AUTHORITY.METHODOLOGY,
  'economics.merchantCurveBasis.text': AUTHORITY.METHODOLOGY,
  /* Why a required field carries no value. Methodology, not analyst assumption:
     it is a statement about what the evidence supports, and automation must
     never be able to close it by supplying a number. */
  // A missing-input reason is a methodology constraint. Observed feeds cannot author it.
  'economics.unavailable.capexPerMW': AUTHORITY.METHODOLOGY,
  'economics.unavailable.opexPerMW': AUTHORITY.METHODOLOGY,
  'economics.unavailable.merchGross': AUTHORITY.METHODOLOGY,
  'economics.unavailable.feePct': AUTHORITY.METHODOLOGY,
  'economics.unavailable.grantPct': AUTHORITY.METHODOLOGY,
  'economics.unavailable.degr': AUTHORITY.METHODOLOGY,
  'economics.unavailable.toll': AUTHORITY.METHODOLOGY,
  'economics.unavailable.tollYears': AUTHORITY.METHODOLOGY,
  'economics.unavailable.contractYears': AUTHORITY.METHODOLOGY,
  'economics.unavailable.postFactor': AUTHORITY.METHODOLOGY,
  'economics.unavailable.services': AUTHORITY.METHODOLOGY,
  /* Saudi Arabia's withheld SSA price (2026-10-29). */
  'economics.unavailable.contracted': AUTHORITY.METHODOLOGY,

  // Network-access haircut. What is lost when a market's access regime
  // deprioritises you. Observable in principle from constraint data, which is
  // why it is proposable rather than methodology.
  'economics.naqFactor': AUTHORITY.ANALYST,

  // Long-term award. The payment is a bid into a pay-as-bid auction that does
  // not publish clearing prices, so it is an assumption informed by a published
  // ceiling; the tenor and the clawback are rules, but reading the clawback as a
  // retention fraction is a modelling decision.
  'economics.ltda.payment': AUTHORITY.ANALYST,
  'economics.ltda.cis.floor': AUTHORITY.ANALYST,
  'economics.ltda.cis.ceiling': AUTHORITY.ANALYST,
  'economics.ltda.cis.paymentCap': AUTHORITY.ANALYST,
  'economics.ltda.cis.repaymentCap': AUTHORITY.ANALYST,
  'economics.ltda.years': AUTHORITY.ANALYST,
  'economics.ltda.merchantRetention': AUTHORITY.METHODOLOGY,
  'economics.ltda.note': AUTHORITY.METHODOLOGY,
  /* What the award pays after its term ends, and whether a capital grant may be
     stacked on top of a competitively bid award. Both are modelling positions
     rather than published scheme parameters. */
  'economics.ltda.postFactor': AUTHORITY.METHODOLOGY,
  'economics.ltda.excludesGrant': AUTHORITY.METHODOLOGY,
  /* An eligibility rule the scheme publishes, where it has one. */
  'economics.ltda.minDurationHours': AUTHORITY.ANALYST,
  /* The area's published adjustment factor: the award is paid on awarded kW
     (installed × factor). A rule read from OCCTO, not a judgement. */
  'economics.ltda.awardFactor': AUTHORITY.METHODOLOGY,

  // Policy-set, therefore observable in principle.
  'economics.grantPct': AUTHORITY.ANALYST,
  'economics.grantCapPerMWh': AUTHORITY.ANALYST,
  'economics.grantCapAbsolute': AUTHORITY.ANALYST,

  // Degradation is a warranty/engineering assumption, not a market observation.
  'economics.degr': AUTHORITY.METHODOLOGY,

  // The renewal curve is by construction "assumed, not won" — see the engine's
  // auction-renewal model. Automating it would automate exactly the speculation
  // the three-class split was built to keep visible.
  'economics.auctionRenewalCurve': AUTHORITY.METHODOLOGY,
  'economics.riskClass': AUTHORITY.METHODOLOGY,

  /* ---- what the renewal curve is made of ---------------------------------
     The curve above is a blended number and stays METHODOLOGY. Its components
     do not all belong in one class, and that is the reason for decomposing it.

     The SECURED year is a cleared auction. Its clearing price and its
     accreditation factor are both published by the auction body — PJM posts the
     RPM result and the ELCC class ratings as separate documents — so they are
     exactly the kind of observation the ETL exists to notice, and they are
     proposable. The payment is their product and moves only when they do.

     The ASSUMED years are not. They are a forward path a human approved, with no
     observable counterpart until each auction actually runs, which is precisely
     what ANALYST_SCENARIO is for: automation may recompute the payment when the
     approved price and accreditation paths change, but may not redefine the
     paths. A machine has no standing to argue what PJM clears at in 2034. */
  'economics.auctionRenewalScenario.securedYear.price': AUTHORITY.ANALYST,
  'economics.auctionRenewalScenario.securedYear.accreditation': AUTHORITY.ANALYST,
  'economics.auctionRenewalScenario.securedYear.paymentPerMWYr': AUTHORITY.ANALYST,
  'economics.auctionRenewalScenario.securedYear.deliveryYear': AUTHORITY.CONFIG,
  'economics.auctionRenewalScenario.securedYear.priceUnit': AUTHORITY.CONFIG,
  // Whether the year cleared is a fact about the world, but it is the structural
  // claim the whole split rests on, so it is not machine-touchable.
  'economics.auctionRenewalScenario.securedYear.cleared': AUTHORITY.METHODOLOGY,

  'economics.auctionRenewalScenario.years': AUTHORITY.ANALYST_SCENARIO,
  'economics.auctionRenewalScenario.basis': AUTHORITY.METHODOLOGY,
  'economics.auctionRenewalScenario.source': AUTHORITY.METHODOLOGY,
  'economics.auctionRenewalScenario.gate': AUTHORITY.METHODOLOGY,

  // Qualitative notes attached to revenue lines.
  'economics.capNote': AUTHORITY.METHODOLOGY,
  'economics.tollNote': AUTHORITY.METHODOLOGY,
  'economics.grantNote': AUTHORITY.METHODOLOGY,

  /* ---- the merchant vintage ------------------------------------------------
     Which year both merchant legs are priced at, and the three cases at that
     year. See src/comparison/vintage.js.

     The year itself is METHODOLOGY, not an observation: it follows from how the
     base route covers merchant exposure, and no feed implies it. The three cases
     are ANALYST_SCENARIO — forward views a human approved, which automation may
     recompute when the approved inputs move but may not redefine. That is the
     same class the services decay curve carries, for the same reason.

     Note that the base case is the published seed and the outer cases are the
     band endpoints; classifying them here does not create a second writable copy
     of those numbers, because vintage.js derives them rather than restating them. */
  /* The observed day-ahead value the merchant line is checked against
     (src/governance/briefing.js, merchantCoverage). The value is an
     observation from a published price series, so proposable; the factor
     that restates the line at the observed year comes from the dated path, an
     approved forward case; which series and year are used is methodology. */
  'merchantEvidence.year': AUTHORITY.METHODOLOGY,
  'merchantEvidence.hours': AUTHORITY.METHODOLOGY,
  'merchantEvidence.observedPerMW': AUTHORITY.ANALYST,
  'merchantEvidence.restateFactor': AUTHORITY.ANALYST_SCENARIO,
  'merchantEvidence.range': AUTHORITY.ANALYST,
  'merchantEvidence.pathFit': AUTHORITY.METHODOLOGY,
  'merchantEvidence.source': AUTHORITY.METHODOLOGY,
  'merchantEvidence.basis': AUTHORITY.METHODOLOGY,
  'merchantVintage.year': AUTHORITY.METHODOLOGY,
  'merchantVintage.basis': AUTHORITY.METHODOLOGY,
  'merchantVintage.cases.downside.merchGross': AUTHORITY.ANALYST_SCENARIO,
  'merchantVintage.cases.downside.services': AUTHORITY.ANALYST_SCENARIO,
  'merchantVintage.cases.base.merchGross': AUTHORITY.ANALYST_SCENARIO,
  'merchantVintage.cases.base.services': AUTHORITY.ANALYST_SCENARIO,
  'merchantVintage.cases.upside.merchGross': AUTHORITY.ANALYST_SCENARIO,
  'merchantVintage.cases.upside.services': AUTHORITY.ANALYST_SCENARIO,

  // ---- narrative: the investment thesis ------------------------------------
  'narrative.archetype': AUTHORITY.METHODOLOGY,
  'narrative.thesis': AUTHORITY.METHODOLOGY,
  'narrative.pipelineRatio': AUTHORITY.ANALYST,

  // ---- engine participation ------------------------------------------------
  // Whether a market's inputs are complete enough to publish a number is an
  // analyst's call about data quality, not a threshold a script should trip.
  'researchOnly': AUTHORITY.METHODOLOGY,
  'engineReady': AUTHORITY.METHODOLOGY,

  // Which route a market is PRESENTED under. Japan moving from the annual
  // capacity auction to the long-term award is the house view on what a
  // Japanese battery is, and no observation settles it.
  'baseStrategy': AUTHORITY.METHODOLOGY,
};

/**
 * Manifest fields, classified.
 *
 * `status`, the old investment stance chip, was retired on 2026-10-12 and is
 * refused by validation, so it has no row. Like any unknown field it still
 * reads as methodology, because the lookup fails closed.
 *
 * The freshness fields (`asOf`, `dataDate`, `lastVerified`, `sourceHealth`)
 * describe the SEED data and stay human-written. Live freshness is not recorded
 * here at all: it lives in each snapshot's provenance envelope, which the UI
 * reads directly. That keeps the wall absolute — the ETL never needs write
 * access to src/ even for its own metadata.
 */
export const MANIFEST_AUTHORITY = {
  id: AUTHORITY.CONFIG,
  slug: AUTHORITY.CONFIG,
  flag: AUTHORITY.CONFIG,
  shortName: AUTHORITY.CONFIG,
  name: AUTHORITY.CONFIG,
  currency: AUTHORITY.CONFIG,
  currencySymbol: AUTHORITY.CONFIG,
  locale: AUTHORITY.CONFIG,
  timezone: AUTHORITY.CONFIG,
  color: AUTHORITY.CONFIG,
  /* The second visual channel, for markets past the fourteen-hue palette
     ceiling. Presentation exactly like `color` — it carries no market fact, so
     it is classified the same way rather than as a judgement. */
  pattern: AUTHORITY.CONFIG,
  dashboardId: AUTHORITY.CONFIG,
  region: AUTHORITY.CONFIG,

  modelVersion: AUTHORITY.METHODOLOGY,

  asOf: AUTHORITY.ANALYST,
  dataDate: AUTHORITY.ANALYST,
  lastVerified: AUTHORITY.ANALYST,
  sourceHealth: AUTHORITY.ANALYST,
};

/**
 * Global normalization assumptions, classified.
 *
 * FX is the one genuinely observable entry: ECB publishes reference rates daily.
 * It is still ANALYST rather than OBSERVED, and that is deliberate. The rate the
 * engine uses is the rate the analyst approved; the live rate is published
 * alongside it as an observation. Letting a daily rate silently move every
 * published IRR would mean the site said something different each morning with
 * no one having decided it should.
 *
 * The exit yields and life are methodology. No feed implies a discount rate.
 */
export const ASSUMPTION_AUTHORITY = {
  'FX.AUD': AUTHORITY.ANALYST,
  'FX.GBP': AUTHORITY.ANALYST,
  'FX.EUR': AUTHORITY.ANALYST,
  'FX.JPY': AUTHORITY.ANALYST,
  FX_SEED_DATE: AUTHORITY.ANALYST,

  LIFE: AUTHORITY.METHODOLOGY,
  EXIT_Y_CONTRACTED: AUTHORITY.METHODOLOGY,
  EXIT_Y_MERCHANT: AUTHORITY.METHODOLOGY,
  EXIT_Y_OPEX: AUTHORITY.METHODOLOGY,
  EXIT_Y_AUCTION: AUTHORITY.METHODOLOGY,
  UNLEVERED: AUTHORITY.METHODOLOGY,
  EXIT_YEARS: AUTHORITY.CONFIG,
  FX_NOTE: AUTHORITY.METHODOLOGY,

  /* Sponsor underwriting position (src/comparison/sponsorAssumptions.js).

     Both are METHODOLOGY, and the reasoning is the same one that puts the exit
     yields there: no feed observes them. The OEM multiplier is a negotiated
     buying position and the discount delta is a view on the cost of capital —
     neither is a published series, and both move every IRR the platform prints,
     on the cockpit and on all twelve dashboards. An ETL that could propose
     against these could restate the entire house position overnight. */
  OEM_CAPEX_MULTIPLIER: AUTHORITY.METHODOLOGY,
  SPONSOR_DISCOUNT_DELTA_PP: AUTHORITY.METHODOLOGY,

  /* How wide the design-fit band is (src/comparison/designFit.js). How close two
     designs must be before the sweep stops telling them apart is a position on
     precision, not an observation. */
  DESIGN_FIT_TOLERANCE: AUTHORITY.METHODOLOGY,

  /* End-of-life site value (src/acquisition/siteValue.js), signed off on
     27 November 2026. The observed connection prices are ANALYST: a newer
     public deal price may be proposed, never applied. The 50% survival weight
     is a ruling, not an observation, so it is METHODOLOGY. */
  SITE_VALUE: AUTHORITY.ANALYST,
  SITE_VALUE_WEIGHT: AUTHORITY.METHODOLOGY,
};

/* ---------------------------------------------------------------------------
   Ranges — the bounds the Investment Lab enforces.

   Classified by RULE rather than by enumeration, because every band has the same
   seven leaves and the same governance answer whichever field it bounds. Listing
   `ranges.capexPerMW.min` … `ranges.tollYears.gate` for eight markets would be a
   hundred lines that say one thing four times over.

   The answer itself:

     min / max   ANALYST. A bound is a claim about what the evidence supports.
                 Two auction clears moving is exactly the kind of observation the
                 ETL should be able to notice and propose against — the same
                 class the value it bounds already carries.

     seed        Inherits from the economics field it mirrors, and cannot be more
                 permissive than it. A band must never become a side door through
                 which automation writes a value it is not allowed to write.

     kind        METHODOLOGY. Whether a band counts as sourced or dispersed is an
     basis       argument about evidence, and `source` is a citation — the
     source      existing test in this suite says automation must not be able to
     gate        propose a change to one of those.
   --------------------------------------------------------------------------- */
const RANGE_LEAF_AUTHORITY = {
  min: AUTHORITY.ANALYST,
  max: AUTHORITY.ANALYST,
  kind: AUTHORITY.METHODOLOGY,
  basis: AUTHORITY.METHODOLOGY,
  source: AUTHORITY.METHODOLOGY,
  gate: AUTHORITY.METHODOLOGY,
};

/** Resolves a `ranges.<field>.<leaf>` path, or null when the path is not one. */
function rangeAuthority(path){
  if (!path.startsWith('ranges.')) return null;
  const rest = path.slice('ranges.'.length);
  const cut = rest.lastIndexOf('.');
  if (cut < 0) return null;
  const field = rest.slice(0, cut);            // may itself be dotted: `ltda.payment`
  const leaf = rest.slice(cut + 1);
  if (leaf === 'seed') return COMPARISON_AUTHORITY['economics.' + field] ?? AUTHORITY.METHODOLOGY;
  return RANGE_LEAF_AUTHORITY[leaf] ?? null;
}

/* ---------------------------------------------------------------------------
   Route rules in a duration response — `durationResponse.routeRules.<route>.<leaf>`.

   Classified by LEAF whatever the route, for the reason the ranges above are:
   every rule has the same leaves and the same governance answer.

     quotedHours   ANALYST. The duration a deal or a bid was priced at, a
     floorHours    scheme's duration floor and its term are facts about the deal
     termYears     or the scheme, and a newer one is evidence a machine may bring.

     floorKind     METHODOLOGY. Whether a floor closes a route or de-rates it,
     holdForTerm   whether it must hold for the whole term, and what an award is
     paymentBasis  paid on are readings of a scheme's rules: the positions
     note          decision 6 of the plan took and research gate DG-5 tests.
   --------------------------------------------------------------------------- */
const ROUTE_RULE_LEAF_AUTHORITY = {
  quotedHours: AUTHORITY.ANALYST,
  floorHours: AUTHORITY.ANALYST,
  termYears: AUTHORITY.ANALYST,
  floorKind: AUTHORITY.METHODOLOGY,
  holdForTerm: AUTHORITY.METHODOLOGY,
  paymentBasis: AUTHORITY.METHODOLOGY,
  note: AUTHORITY.METHODOLOGY,
};

/** Resolves a `durationResponse.routeRules.<route>.<leaf>` path, or null. */
function routeRuleAuthority(path){
  const m = /^durationResponse\.routeRules\.[^.]+\.([^.]+)$/.exec(path);
  return m ? (ROUTE_RULE_LEAF_AUTHORITY[m[1]] ?? null) : null;
}

/* IC review metadata is a human-owned decision overlay. It is deliberately
   classified as one restrictive subtree: automation may read and recompute from
   it, but may neither publish nor propose changes to review conclusions,
   evidence labels, gates or contract-risk judgements. */
function refinementAuthority(path){
  return path.startsWith('refinement.') ? AUTHORITY.METHODOLOGY : null;
}
/* ---------------------------------------------------------------------------
   Queries. Callers ask these rather than reading the tables directly, so the
   default for an unrecognised path is safe rather than permissive.
   --------------------------------------------------------------------------- */

/**
 * Authority for a dotted path within a market comparison interface.
 * An unknown path is treated as METHODOLOGY — the most restrictive class — so
 * that forgetting to classify a new field fails closed rather than open.
 */
export function comparisonAuthority(path){
  return COMPARISON_AUTHORITY[path] ?? rangeAuthority(path) ?? routeRuleAuthority(path)
    ?? refinementAuthority(path) ?? AUTHORITY.METHODOLOGY;
}

/**
 * Has this path been classified deliberately, rather than falling through to the
 * fail-closed default? The suite asserts this over every field of every market,
 * so a new comparison field cannot be added without someone deciding who owns it.
 */
export function isClassified(path){
  return (path in COMPARISON_AUTHORITY) || rangeAuthority(path) != null
    || routeRuleAuthority(path) != null || refinementAuthority(path) != null;
}

/** Authority for a manifest field. Unknown fields fail closed. */
export function manifestAuthority(field){
  return MANIFEST_AUTHORITY[field] ?? AUTHORITY.METHODOLOGY;
}

/** Authority for a global assumption. Unknown keys fail closed. */
export function assumptionAuthority(key){
  return ASSUMPTION_AUTHORITY[key] ?? AUTHORITY.METHODOLOGY;
}

/** Authority for a section of a market view. Anything that is not a section fails closed. */
export function viewAuthority(section){
  return VIEW_AUTHORITY[section] ?? AUTHORITY.METHODOLOGY;
}

/** Authority for a section of a scout card. Anything else fails closed. */
export function scoutAuthority(section){
  return SCOUT_AUTHORITY[section] ?? AUTHORITY.METHODOLOGY;
}

/** May automation write this value directly, with no human in the loop? */
export function canMachineWrite(authority){
  return MACHINE_WRITABLE.has(authority);
}

/** May automation open a pull request proposing a change to this value? */
export function canMachinePropose(authority){
  return MACHINE_PROPOSABLE.has(authority);
}

/**
 * Human-readable explanation of a class. Rendered in the UI next to a value and
 * in the drift report, so a reader can always tell who set what they are
 * looking at.
 */
export const AUTHORITY_LABEL = {
  [AUTHORITY.OBSERVED]: ['Observed — fetched from a public source', '实测 — 取自公开来源'],
  [AUTHORITY.DERIVED]: ['Derived — computed from observed data', '衍生 — 由实测数据计算'],
  [AUTHORITY.DERIVED_OBSERVED]: ['Derived-observed — deterministic calculation from official data', '观察衍生 — 基于官方数据的确定性计算'],
  [AUTHORITY.OFFICIAL_FORECAST]: ['Official forecast — source pathway and vintage preserved', '官方预测 — 保留来源情景与版本'],
  [AUTHORITY.ANALYST_SCENARIO]: ['Analyst scenario — human-approved forward case', '分析师情景 — 人工批准的前瞻情景'],
  [AUTHORITY.ILLUSTRATIVE_SEED]: ['Illustrative — excluded from investment metrics', '示例数据 — 不计入投资指标'],
  [AUTHORITY.ANALYST]: ['Analyst assumption — automation may propose, not change', '分析师假设 — 自动化仅可建议，不可更改'],
  [AUTHORITY.METHODOLOGY]: ['Analyst methodology — human-set only', '分析师方法论 — 仅由人工设定'],
  [AUTHORITY.VIEW]: ['View — judgement applied only by the analyst', '观点 — 仅由分析师确认并应用的判断'],
  [AUTHORITY.CONFIG]: ['Configuration', '配置'],
};
