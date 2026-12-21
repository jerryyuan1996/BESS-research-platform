// Supplements to the preserved original-story evidence. No private agreement
// or fee is inferred from a public market rule. New sources checked 14 Nov 2026.
const source = (title, url, locator) => ({ title, url, locator, checkedOn: '2026-11-14' });
export const LOGIC_SOURCES = {
	nl: {
		'LOGIC-NL-ACCESS': {
			title: "ACM · TDTR", url: 'https://www.acm.nl/nl/publicaties/codebesluit-operationalisering-tdtr-tijdsduurgebonden-transportrecht',
			locator: "Minimum transport hours and the timetable for notices.", checkedOn: '2026-12-21',
		},
		'LOGIC-NL-TOLL': {
			title: "Dutch four-hour storage agreement", url: 'https://return.energy/news/return-and-vattenfall-sign-long-term-agreement-for-sirius-as-project-reaches-financial-close',
			locator: "Contract announcement. No site fee assumed.", checkedOn: '2026-12-21',
		},
		'LOGIC-NL-TARIFF': {
			title: "ACM · 2027 network tariffs", url: 'https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027',
			locator: "Separate contracted power from metered peak charges.", checkedOn: '2026-12-21',
		},
	},
	gr: {
		'LOGIC-GR-AWARD': {
			title: "Greek regulator · National report 2025", url: 'https://www.ceer.eu/wp-content/uploads/2026/02/National-Report-2025_Greece.pdf#page=85',
			locator: "Storage award terms and period of operating support.", checkedOn: '2026-12-21',
		},
		'LOGIC-GR-SETTLE': {
			title: "RAAEY · Operating aid methodology", url: 'https://www.raaey.gr/energeia/wp-content/uploads/2025/10/%CE%A8%CE%97%CE%918%CE%99%CE%94%CE%9E-989.pdf#page=16',
			locator: "Group reference revenue and two-way settlement.", checkedOn: '2026-12-21',
		},
		'LOGIC-GR-QUEUE': {
			title: "YPEN · Standalone connections", url: 'https://ypen.gov.gr/epitachynetai-i-anaptyxi-tis-apothikefsis-energeias-anoigei-o-dromos-gia-erga-ischyos-4-700-mw/',
			locator: "Ranked applications and eligibility for connection offers.", checkedOn: '2026-12-21',
		},
	},
	pt: {
		'LOGIC-PT-LOT': {
			title: "OMIP · Access lots", url: 'https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=34',
			locator: "Lot capacities and connection points.", checkedOn: '2026-12-21',
		},
		'LOGIC-PT-LIMIT': {
			title: "OMIP · Operating limits", url: 'https://www.omip.pt/sites/default/files/2026-10/programa-do-procedimento_armazenamento-autonomo.pdf#page=35',
			locator: "Combined equivalent hours in both directions.", checkedOn: '2026-12-21',
		},
		'LOGIC-PT-ZONE': {
			title: "OMIE · Public data formats", url: 'https://www.omie.es/sites/default/files/2025-09/formato_ficheros_inf_pub_137_1.pdf',
			locator: "Distinct Portuguese and Spanish settlement prices.", checkedOn: '2026-12-21',
		},
	},
	cl: {
		'LOGIC-CL-BUS': {
			title: "CEN · Costos marginales", url: 'https://www.coordinador.cl/costos-marginales/',
			locator: "Local marginal cost by bus and interval.", checkedOn: '2026-12-21',
		},
		'LOGIC-CL-POWER': {
			title: "Decreto 70 · Chile", url: 'https://www.bcn.cl/leychile/navegar?idNorma=1204012',
			locator: "Transitional table of initial storage power by duration.", checkedOn: '2026-12-21',
		},
		'LOGIC-CL-NODES': {
			title: "CNE · November 2026", url: 'https://www.cne.cl/wp-content/uploads/2026/11/RMensual_v202611.pdf',
			locator: "Separate monthly node prices and contract averages.", checkedOn: '2026-12-21',
		},
	},
	de: {
		'LOGIC-DE-RESERVES': source(
			'German TSOs · Balancing services and prequalification',
			'https://www.regelleistung.net/en-us/',
			'Product qualification, tendering and activation are separate steps; no private toll terms are established.',
		),
	},
	ercot: {
		'LOGIC-ERCOT-RULES': source(
			'ERCOT · Current Nodal Protocols',
			'https://www.ercot.com/mktrules/nprotocols/current',
			'Sections 4–6: day-ahead, reliability and real-time operations; energy-storage state of charge and ancillary obligations. No private toll price.',
		),
	},
	pjm: {
		'LOGIC-PJM-MARKETS': source(
			'PJM · Energy market and ancillary services',
			'https://www.pjm.com/markets-and-operations',
			'Separate energy, capacity and ancillary market activities; no implied simultaneous dispatch rights.',
		),
	},
	es: {
		'LOGIC-ES-OMIE': source(
			'OMIE · Day-ahead market',
			'https://www.omie.es/en/mercado-de-electricidad',
			'Executed energy trading; the illustration contains no observed price series or capture calculation.',
		),
		'LOGIC-ES-REE': source(
			'Red Eléctrica · Participation in balancing services',
			'https://www.ree.es/es/clientes/representante/participacion-en-servicios-de-balance/como-participar-en-los-servicios-de-balance',
			'System-operator qualification is required before participation.',
		),
		'LOGIC-ES-CAPACITY': source(
			'BOE · Order TED/966/2026, peninsular capacity market',
			'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-19329',
			'Arts. 3, 7, 10–11, 15, 22 and 27: firm capacity, auction award, aid treatment and obligations. Enactment does not establish a project award.',
		),
		'LOGIC-ES-GRANT': {
			title: 'MITECO · PINALM investment support awards',
			url: 'https://www.miteco.gob.es/content/dam/miteco/es/prensa/20251230_NdP.%20El%20MITECO%20asigna%20818%20millones%20a%20126%20proyectos%20que%20reforzar%C3%A1n%20el%20almacenamiento%20energ%C3%A9tico%20a%20gran%20escala%20en%20todo%20el%20pa%C3%ADs.pdf',
			locator:
				'Existing Spain research source, read 29 October 2026. Investment support and awarded projects; not recurring service remuneration.',
			checkedOn: '2026-10-29',
		},
	},
	ca_on: {
		'LOGIC-ON-PROCUREMENT': source(
			'IESO · Second Long-Term Request for Proposals',
			'https://www.ieso.ca/Sector-Participants/Resource-Acquisition-and-Contracts/Long-Term-2-RFP',
			'Capacity and energy streams and their separate windows; subsequent draft windows do not amend executed earlier contracts.',
		),
		'LOGIC-ON-CONTRACT': source(
			'IESO · LT2(c-1) final consolidated contract, 4 November 2025',
			'https://www.ieso.ca/-/media/Files/IESO/Document-Library/long-term-rfp/capacity/LT2c-1-20251104-Contract-Consolidated-with-Addendum-1-and-2-and-3.pdf',
			'Articles 2–4 and Exhibit J: operating duties, other products, capacity commitments, monthly payment and storage adjustments. Form terms are not proof of an individual award.',
		),
	},
	sa: {
		'LOGIC-SA-PROCUREMENT': source(
			'Saudi Press Agency · SPPC storage procurement qualification',
			'https://www.spa.gov.sa/en/N2568317',
			'22 April 2026: BOO project companies contract with the Principal Buyer through a Storage Services Agreement. The notice does not disclose tariff, deductions or operating-rights allocation.',
		),
	},
};
