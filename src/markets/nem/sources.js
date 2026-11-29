/* ---------------------------------------------------------------------------
   NEM — source register.

   Lives next to the market (brief section 20) and is rendered by the shared
   components/sourceDrawer.js. Two things about this register are worth stating
   because they shape what the dashboard can and cannot claim:

     · AEMO publishes an unusual amount — quarterly market dynamics, marginal
       loss factors, the Integrated System Plan — so the NEM's grid and
       congestion layers rest on primary official data.
     · almost nothing about CONTRACT PRICES is published. CIS floors and
       ceilings are commercial-in-confidence for every project, and no Australian
       BESS toll price has ever been disclosed. Those gaps are registered here as
       coverage gaps rather than left implicit.
   --------------------------------------------------------------------------- */
import { QUOTE_SOURCES } from '../../comparison/supplierQuote.js';

const SRC = {
  smallResourceAggregator: {
    file:'AEMO — Small Resource Aggregators in the NEM', status:['Official fact sheet','官方说明'],
    provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'},
    date:'Jul 2024', lastChecked:'2026-11-26', cy:'Small units can sell energy and contingency FCAS via an IRP-SRA. Regulation FCAS is outside this route.',
    url:'https://www.aemo.com.au/-/media/files/electricity/nem/participant_information/registration/2024/registration-fact-sheet-nem-small-resource-aggregators.pdf',
  },
  smallExemptionConsultation: {
    file:'AEMO — Guide to Registration Exemptions and Production Unit Classifications consultation', status:['Official consultation','官方咨询'],
    provenance:{authority:'official',publication:'consultation',availability:'public',verification:'verified'},
    date:'Sep 2026', lastChecked:'2026-11-26', cy:'Consultation timetable and proposed revisions to registration exemptions.',
    url:'https://www.aemo.com.au/consultations/current-and-closed-consultations/guide-to-registration-exemptions-and-production-unit-classifications',
  },
  smallStorageTariffDecision: {
    file:'AER — Essential Energy tariff structure decision, Attachment 19', status:['Official decision','监管决定'],
    provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'},
    date:'Apr 2024', lastChecked:'2026-11-26', cy:'The final tariff structure removed the high-voltage storage rebate parameter and broadened storage eligibility.',
    url:'https://www.aer.gov.au/system/files/2024-04/AER%20-%20Final%20Decision%20Attachment%2019%20-%20Tariff%20structure%20statement%20-%20Essential%20Energy%20-%202024%E2%80%9329%20Distribution%20revenue%20proposal%20-%20April%202024_0.pdf',
  },
  smallStoragePriceLists: {
    file:'AER — approved distributor price lists, FY2026–27', status:['Tariff coverage pending','费率覆盖待核实'],
    provenance:{authority:'official',publication:'final',availability:'public',verification:'requires-reverification'},
    date:'2026–27', lastChecked:'2026-11-26', cy:'The price lists are public. The six storage tariffs, eligible capacities and charge windows still need a verified table.',
    url:'https://www.aer.gov.au/industry/networks/pricing-proposals',
  },
  smallStorageBenchmark: {
    file:'Gridcog — NEM sub-5 MW solar and storage benchmark', status:['External simulation','外部模拟测算'],
    provenance:{authority:'third-party',publication:'final',availability:'public',verification:'verified'},
    date:'Jun 2026', lastChecked:'2026-11-26', cy:'Simulated energy, contingency FCAS and network charges using observed prices. An external comparison for two- and four-hour projects.',
    url:'https://www.gridcog.com/benchmark-projects/nem-sub-5mw-solar-and-storage---june-2026',
  },
  fastFrequencyResponse: { file:'AEMO — Fast Frequency Response', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'9 Oct 2023', cy:'Very Fast FCAS: final rule 15 July 2021; market commencement 9 October 2023', url:'https://www.aemo.com.au/initiatives/major-programs/nem-reform-program/nem-reform-program-initiatives/fast-frequency-response', lastChecked:'2026-11-10' },
  /* The supplier quotation and its MSA — capex DC block and the service package (2026-10-17). */
  ...QUOTE_SOURCES,
  qed: { file:'AEMO — Quarterly Energy Dynamics', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Jul 2026', cy:'Q2 2026 prices, dispatch, battery revenue and FCAS', url:'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/nem-forecasting-and-planning/quarterly-energy-dynamics' },
  isp: { file:'AEMO — 2026 Integrated System Plan', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Jun 2026', cy:'Optimal development path to 2050; actionable and committed projects', url:'https://www.aemo.com.au/energy-systems/major-publications/integrated-system-plan-isp', authority:'official-forecast', historical:'Committed and anticipated network projects', forecast:'Storage requirement to 2030 and 2050; named transmission with commissioning years', frequency:'Biennial', format:'PDF + appendices', machineReadable:'Limited', automation:'C — fetchable; extraction requires review', lastChecked:'2026-08-01', freshness:'Current 2026 ISP vintage' },
  /* The ISP body and the explainer map show project status by colour only.
     Appendix A5 is the project-level authority and is cited separately wherever
     the register draws a status class, scope, cost or proponent-advised date. */
  ispA5: { file:'AEMO — 2026 ISP Appendix A5: Network Investments', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Jun 2026', cy:'Every ODP network investment by status class, with scope, reported cost and timing', url:'https://www.aemo.com.au/-/media/files/major-publications/isp/2026/appendices/a5-network-investments.pdf', authority:'official-forecast', historical:'Committed and anticipated project scope and delivery status', forecast:'Actionable, future and distribution projects with proponent-advised and earliest in-service dates', frequency:'Biennial, with the ISP', format:'PDF', machineReadable:'No — tabular data is embedded in the PDF', automation:'C — fetchable; extraction requires review', lastChecked:'2026-08-02', freshness:'Final 2026 ISP vintage, published 25 June 2026' },
  mlf: { file:'AEMO — Marginal Loss Factors', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Apr 2026', cy:'FY2026-27 connection-point loss factors', url:'https://www.aemo.com.au/energy-systems/electricity/national-electricity-market-nem/data-nem/network-data/marginal-loss-factors', authority:'observed', historical:'Annual published factors by connection point', forecast:'None — republished each 1 April', frequency:'Annual, effective 1 July', format:'PDF + workbook', machineReadable:'Partial', automation:'B — scheduled annual fetch', lastChecked:'2026-08-01', freshness:'FY2026-27 vintage, effective 1 July 2026' },
  cis: { file:'DCCEEW — Capacity Investment Scheme', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Jun 2026', cy:'Tender results: project, MW, MWh, state', url:'https://www.dcceew.gov.au/energy/renewable/capacity-investment-scheme', authority:'observed', historical:'Awarded volumes by tender round', forecast:'Announced future tender volumes and closing dates', frequency:'Per tender round', format:'HTML', machineReadable:'Limited', automation:'C — page monitor; prices are not published', lastChecked:'2026-08-01', freshness:'Tender 8 results, 24 June 2026' },
  gencost: { file:'CSIRO — GenCost 2025-26 Final Report', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'15 Jul 2026', cy:'Capital cost by technology and duration', url:'https://www.csiro.au/en/research/technology-space/energy/GenCost', authority:'observed', historical:'Annual cost series since 2018', forecast:'Projections to 2050 by scenario', frequency:'Annual', format:'PDF + data portal workbook', machineReadable:'Partial', automation:'C — headline costs extractable; fixed O&M sits in an appendix workbook', lastChecked:'2026-08-01', freshness:'2025-26 final vintage' },
  aemc: { file:'AEMC — Transmission access reform', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Dec 2025', cy:'Congestion Relief Market recommendation and ministerial response', url:'https://www.aemc.gov.au/market-reviews-advice/transmission-access-reform' },
  nelson: { file:'NEM Wholesale Market Settings Review (Nelson Review) — final report', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'16 Dec 2025', cy:'Energy-only model retained; ESEM successor design', url:'https://www.dcceew.gov.au/energy/markets/national-electricity-market-review' },
  ltesa: { file:'NSW Climate and Energy Action — Electricity Infrastructure Roadmap LTESA tenders', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'Long-duration storage LTESA rounds and annuity caps', url:'https://www.energy.nsw.gov.au/nsw-plans-and-progress/major-state-projects/electricity-infrastructure-roadmap' },
  humelink: { file:'Transgrid — HumeLink', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'500 kV Wagga Wagga – Bannaby – Maragle, under construction', url:'https://www.transgrid.com.au/projects-innovation/humelink' },
  cwo: { file:'EnergyCo NSW — Central-West Orana REZ Transmission Project', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'4.5 GW network capacity, commissioning 2028', url:'https://www.energyco.nsw.gov.au/our-projects/central-west-orana-renewable-energy-zone/transmission-project' },
  pec: { file:'AEMO — Project EnergyConnect market integration', status:['Official — Public','官方 — 公开'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'Nov 2026', cy:'Stage 2 capacity release and loop settlement commencement', url:'https://www.aemo.com.au/initiatives/major-programs/nem-reform-program/nem-reform-program-initiatives/project-energyconnect-market-integration-project' },
  aer: { file:'AER — network revenue and contingent project determinations', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'Approved transmission capex, including Marinus Link Stage 1', url:'https://www.aer.gov.au/' },
  cec: { file:'Clean Energy Council — Clean Energy Australia Report 2026', status:['Public source','公开来源'], provenance:{authority:'unclassified',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'Financial close volumes and investment totals', url:'https://cleanenergycouncil.org.au/' },
  giscoBoundary: { file:'Natural Earth 110m country boundaries via world-atlas', status:['Public source','公开来源'], provenance:{authority:'unclassified',publication:'final',availability:'public',verification:'verified'}, date:'2026', cy:'Australia outline used as the map base', url:'https://github.com/topojson/world-atlas' },

  /* Opened on 2026-10-12 for the capital-at-risk ledger and the first grades.
     Each `cy` says what the document establishes and stops there. */
  firbSecurity: { file:'Foreign Investment Review Board — Guidance Note 8: National Security, version 2', status:['Official — Final','官方 — 最终'], provenance:{authority:'official',publication:'final',availability:'public',verification:'requires-reverification'}, date:'1 Jul 2023', cy:'A foreign person must notify and seek approval before starting a national security business or taking a direct interest in one; electricity is among the critical infrastructure sectors. The same note the Western Australian register holds. The statutory decision period was not confirmed', url:'https://foreigninvestment.gov.au/sites/foreigninvestment.gov.au/files/2023-07/guidance_note_8_national_security.pdf' },

  contractPriceGap: { file:'NEM long-term contract prices — coverage gap', status:['Not verified','未核实'], provenance:{authority:'internal',publication:'draft',availability:'restricted',verification:'requires-reverification'}, date:'Aug 2026', cy:'CIS floors/ceilings and BESS toll prices', url:'https://www.dcceew.gov.au/energy/renewable/capacity-investment-scheme', authority:'methodology', historical:'No CIS floor, ceiling or payment cap has been published for any project; no Australian BESS toll price has ever been disclosed', forecast:'The Nelson Review recommends the successor ESEM publish its auction clearing prices, which would close this from 2027', frequency:'Reviewed each tender round', format:'Coverage assessment', machineReadable:'No', automation:'D — analyst coverage review', lastChecked:'2026-08-01', freshness:'Assessment current at review date' },
  opexGap: { file:'NEM BESS fixed operating cost — coverage gap', status:['Not verified','未核实'], provenance:{authority:'internal',publication:'draft',availability:'restricted',verification:'requires-reverification'}, date:'Aug 2026', cy:'Fixed O&M per MW per year', url:'https://www.csiro.au/en/research/technology-space/energy/GenCost', authority:'methodology', historical:'GenCost carries fixed O&M in an appendix workbook rather than in extractable report text', forecast:'N/A', frequency:'Annual with each GenCost vintage', format:'Coverage assessment', machineReadable:'No', automation:'D — analyst coverage review', lastChecked:'2026-08-01', freshness:'Assessment current at review date' },
};

export { SRC, SRC as sources };
