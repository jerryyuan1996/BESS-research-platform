// Fix both local cost inputs to the EUR/SEK rate on the project announcement date.
const sekPerEuro = 10.891;
const mw = 10;

export default {
	currency: 'EUR',
	project: ['SE3 standalone battery · Tidaholm cost benchmark', 'SE3 独立储能 · 参照 Tidaholm 投资额'],
	mw,
	mwh: 20,
	capex: Math.round(50_000_000 / sekPerEuro),
	opex: Math.round(230_000 * mw / sekPerEuro),
	years: 15,
	product: ['FCR-N capacity', 'FCR-N 容量费'],
	kind: 'se-fcr',
	price: 15.6,
	checks: [
		{ label: ['Nov 2025 price', '2025 年 11 月均价'], values: { price: 27.3 }, source: 'november' },
		{ label: ['Ei investment benchmark', 'Ei 投资基准'], values: { capex: Math.round(10_470_000 * mw / sekPerEuro) }, source: 'fixedCost' },
	],
	basis: [
		'Tidaholms Energi announced about SEK 50m for 10 MW / 20 MWh. Fixed O&M uses Ei’s 2–3 h benchmark of SEK 230,000/MW/year. Both use 10.891 SEK/EUR on 17 June 2026. The 15-year test holds the November 2026 weighted hourly capacity price flat. Start at half charge, reserve 1 h each way plus 34% extra power and round down in 0.1 MW lots. The single-unit cap is 5% of 600 MW. No activation or spot income is included.',
		'Tidaholms Energi 公布的 10 MW / 20 MWh 项目投资约 5,000 万瑞典克朗。固定运维取监管机构 Ei 的 2–3 小时基准，每兆瓦每年 23 万瑞典克朗。均按公告日 2026 年 6 月 17 日每欧元 10.891 瑞典克朗折算。假设 15 年沿用 2026 年 11 月加权小时容量均价。从半电量起算，双向各保留 1 小时电量及额外 34% 功率，向下取整至 0.1 MW，单元上限为北欧 600 MW 需求的 5%。不计调用和现货收入。',
	],
	refs: ['tidaholm', 'fixedCost', 'fx', 'november', 'energy', 'fcr', 'bidStep', 'nordic'],
	insights: [
		{
			title: ['A large share of awards can coincide with falling prices', 'SE3 中标量占比高，容量价格仍在下跌'],
			body: [
				'SE3 supplied about 48% of November 2026 FCR-N awards in the shared auction. The weighted mean fell from EUR 27.3 to 15.6 per MW-hour year on year, down 43%. The area’s share tells us where winners were located. A site’s win rate requires its own bids and awards.',
				'2026 年 11 月，SE3 约占联合拍卖 FCR-N 中标量的 48%。同期加权容量均价由上年每兆瓦每小时 27.3 欧元降至 15.6 欧元，降幅约 43%。区域占比只能说明中标资源分布，单站中标率仍需逐笔对照申报和成交记录。',
			],
			sources: ['november', 'fcr'],
		},
		{
			title: ['Reconcile two very different construction budgets', '两套造价相差一倍，先核实费用范围'],
			body: [
				'Ei’s generic investment allowance of SEK 10.47m/MW implies SEK 104.7m for 10 MW. At the same exchange rate that is about EUR 9.61m. Retest at this cost until the EPC scope, substation work, connection charges and battery replacements are itemised.',
				'Ei 通用投资基准为每兆瓦 1,047 万瑞典克朗，折合 10 MW 约 1.047 亿瑞典克朗，按相同汇率约为 961 万欧元。取得总包、变电站工程、接入费及换电预算明细前，可用此造价做压力测试。',
			],
			sources: ['fixedCost', 'tidaholm', 'fx'],
		},
		{
			title: ['What a study payment buys', '缴纳研究费能取得什么权利？'],
			body: [
				'In Vattenfall Eldistribution’s area a 10 MW study costs SEK 160,000 under its SEK 150,000 plus SEK 1,000/MW schedule. Payment puts the project on the waiting list. Confirm the local operator and both power limits before paying for a site.',
				'按 Vattenfall Eldistribution 配电区的收费表，研究费为 15 万瑞典克朗加每兆瓦 1,000 克朗，10 MW 合计 16 万克朗。缴费后项目进入等候名单。支付场址对价前，先核对实际配电商及双向容量批复。',
			],
			sources: ['connection'],
		},
	],
	ratings: {
		revenueCertainty: {
			grade: 2,
			reason: [
				'No guaranteed revenue is assumed. Sweden awarded a 12-month fast reserve (FFR) tender in 2025, mostly to storage. That separate award gives this day-ahead FCR-N case no floor.',
				'本情景无保底收入。瑞典 2025 年快速备用（FFR）招标合同为期 12 个月，主要由储能中标。这项独立招标不能为本项目的日前 FCR-N 收入提供保底。',
			],
			sources: ['ffrAward', 'fcr'],
		},
		approvalTransparency: {
			grade: 3,
			reason: [
				'Vattenfall publishes the steps and fees. Queue position and the connection date depend on the individual study and any upstream works.',
				'Vattenfall 公开流程及收费，排队位置和接入日期仍须结合个案研究及上级电网工程确认。',
			],
			sources: ['connection'],
		},
		policyStability: {
			grade: 3,
			reason: [
				'September 2023 rules opened all hours to qualifying limited-energy units. Older qualifications retain prior rules until April 2028. From February 2024, new FCR deliveries receive the auction clearing price instead of the individual bid.',
				'2023 年 9 月新规允许符合条件的有限能量资源申报所有时段，此前已获认证的资源可沿用原规则至 2028 年 4 月。2024 年 2 月起交付的 FCR 改由各轮边际出清价结算。',
			],
			sources: ['energy', 'clearing'],
		},
		saturation: {
			grade: 2,
			reason: [
				'The Swedish Energy Agency estimated 700 MW of large batteries already installed, over three times Sweden’s 226 MW FCR-N requirement for 2026. Separately, 740 MW of storage qualified for FCR-N by 1 October. Qualification does not guarantee dispatch.',
				'瑞典能源署估算大型电池已装机 700 MW，超过 2026 年本国 FCR-N 需求 226 MW 的三倍。另据电网统计，10 月 1 日通过 FCR-N 预认证的储能为 740 MW。两项口径不相加，获认证也不保证中标。',
			],
			sources: ['installed', 'requirement', 'qualified'],
		},
	},
	verdict: 'opportunistic',
	thesis: [
		'Limit diligence to SE3 sites with signed two-way access. At the observed reserve price, require a lower entry price or evidence of additional net cash before committing capital.',
		'仅对已签双向接网协议的 SE3 站点开展尽调。按观察到的调频价格，出资前需压低收购成本，或核实额外净现金流。',
	],
	upgrade: [
		'Revisit if 12 months of awards and settlements, after balancing and operator charges, cover the modelled shortfall at the binding build price. Count energy trades only in unused intervals.',
		'取得有约束力的建设报价后，用 12 个月中标和结算记录扣除平衡及运营费用。若计入未占用时段的电能量交易后可补足测算缺口，再上调判断。',
	],
	stop: [
		'Walk away if access remains preliminary or the seller needs all 10 MW in FCR-N without recharge headroom.',
		'若仅有初步容量分配，或卖方估值要求 10 MW 全部用于 FCR-N、未留回充余量，停止推进。',
	],
	sources: {
		tidaholm: {
			publisher: 'Tidaholms Energi',
			title: ['Tidaholm battery investment and size', 'Tidaholm 储能投资与规模'],
			date: ['17 Jun 2026', '2026 年 6 月 17 日'],
			url: 'https://tidaholmsenergi.se/2026/06/17/teab-investerar-50-miljoner-i-batterilager-i-tidaholm/',
		},
		fixedCost: {
			publisher: 'Energimarknadsinspektionen',
			title: ['Ei R2026:10, table 8 · investment and fixed O&M', 'Ei R2026:10 表 8 · 投资及固定运维费'],
			date: ['2026 edition', '2026 年版'],
			url: 'https://ei.se/download/18.e04a3a31a115817f6717ab/1791456425527/2026-%C3%A5rs-uppdatering-av-tillf%C3%B6rlitlighetsnormen-f%C3%B6r-Sverige-Ei-R2026-10.pdf#page=35',
		},
		fx: {
			publisher: 'European Central Bank',
			title: ['Euro reference rates, OJ C/2026/2946', '欧元参考汇率，欧盟公报 C/2026/2946'],
			date: ['17 Jun 2026', '2026 年 6 月 17 日'],
			url: 'https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=OJ%3AC_202602946',
		},
		november: {
			publisher: 'Svenska kraftnät',
			title: ['Balancing markets, pp. 2–6 · FCR prices and awards', '平衡市场月报第 2–6 页 · 调频价格与分区中标量'],
			date: ['Nov 2026', '2026 年 11 月'],
			url: 'https://www.svk.se/4af545/siteassets/aktorsportalen/bidra-med-reserver/handel-och-prissattning/marknadsanalys-balanstjanster/manadsrapport-balansmarknader-november-2026.pdf#page=2',
		},
		bidStep: {
			publisher: 'Svenska kraftnät',
			title: ['FCR bid increments and unit limit', 'FCR 申报步长及单元上限'],
			date: ['Checked 28 Dec 2026', '2026 年 12 月 28 日核验'],
			url: 'https://www.svk.se/aktorsportalen/bidra-med-reserver/fragor-och-svar-om-reserver/budgivning-och-handel/finns-det-nagon-begransning-av-hur-mycket-ett-stodtjanstbud-far-oka/',
		},
		nordic: {
			publisher: 'Svenska kraftnät',
			title: ['Nordic FCR-N sizing assumption', '北欧 FCR-N 规模假设'],
			date: ['2025–2030', '2025–2030 年'],
			url: 'https://www.svk.se/aktorsportalen/bidra-med-reserver/behov-av-reserver-nu-och-i-framtiden/framtida-volymbehov/',
		},
		ffrAward: {
			publisher: 'Svenska kraftnät',
			title: ['Fast frequency reserve tender awards', '快速调频备用招标结果'],
			date: ['28 Apr 2025', '2025 年 4 月 28 日'],
			url: 'https://www.svk.se/press-och-nyheter/nyheter/balansansvar/2025/ffr-ar-upphandlad-for-2025/',
		},
		clearing: {
			publisher: 'Svenska kraftnät',
			title: ['FCR transition to marginal pricing', 'FCR 改按边际出清价结算'],
			date: ['19 Jan 2024', '2024 年 1 月 19 日'],
			url: 'https://www.svk.se/press-och-nyheter/nyheter/allmanna-nyheter/2024/nu-infors-marginalprissattning-av-frekvenshallningsreserver/',
		},
		installed: {
			publisher: 'Energimyndigheten',
			title: ['ER 2025:37 §2.1.3 · grid batteries', 'ER 2025:37 第 2.1.3 节 · 电网电池装机'],
			date: ['ER 2025:37', 'ER 2025:37'],
			url: 'https://energimyndigheten.a-w2m.se/Arkitektkopia/GetTemplateResource/121?eloid=919ee194f0dc4338a9c51058cc4432bb&elp=portal&elt=t&fn=ER+2025_37webb.pdf&id=919ee194f0dc4338a9c51058cc4432bb&lr=False&res=e81b89f3000541ba87e57773d5b5cb48#page=22',
		},
		requirement: {
			publisher: 'Svenska kraftnät',
			title: ['Swedish 2026 reserve requirement', '瑞典 2026 年调频备用采购要求'],
			date: ['17 Dec 2025', '2025 年 12 月 17 日'],
			url: 'https://www.svk.se/press-och-nyheter/nyheter/balansansvar/2025/beslut-om-upphandlingsvolym-for-frekvenshallningsreserver-fcr-for-2026/',
		},
		qualified: {
			publisher: 'Svenska kraftnät',
			title: ['Qualified reserve volumes by technology', '各技术预认证备用规模'],
			date: ['1 Oct 2026', '2026 年 10 月 1 日'],
			url: 'https://www.svk.se/aktorsportalen/bidra-med-reserver/behov-av-reserver-nu-och-i-framtiden/utbud-pa-marknaderna-for-reserver/',
		},
	},
};
