// Regional anchors and schematic links. Point coordinates identify localities.
const all = ['past', 'current', 'future'];
const active = ['current', 'future'];
const planned = ['future'];
const rte = 'https://www.rte-france.com/';
const services = 'https://www.services-rte.com/fr/decouvrez-nos-offres-de-service/';
const development = rte + 'donnees-publications/plans-strategiques/schema-developpement-reseau';
const history = rte + 'decouvrir-rte/histoire';
const south = 'https://assets.rte-france.com/prod/public/2026-10/2026-10-19-rte-mediterranee-electrification-sud-est-france-2030.pdf';
const central = rte + 'projets/nos-projets/renforcement-reseau-electrique-entre-eguzon-marmagne';
const wind = rte + 'projets/nos-projets/raccordement-saint-nazaire';
const submarine = rte + 'projets/nos-projets/golfe-de-gascogne';

const periods = {
	past: {
		label: ['Earlier · 2013–23', '历史 · 2013 至 2023 年'],
		kicker: ['New supply and routes across the borders', '新增电源与跨境输电通道'],
		thesis: [
			'The west connected large solar and offshore wind projects. New links to Spain in 2015 and Italy in 2022–23 gave surplus power more routes out of France.',
			'西部大型光伏和海上风电陆续接网。2015 年法西互联线和 2022 至 2023 年法意互联线投运后，法国富余电量多了外送通道。',
		],
		implication: [
			'Test how much surplus remained after exports and pumped storage. RTE’s RINGO trial shows how batteries can manage a local constraint without a merchant sale.',
			'测算跨境交易与抽水蓄能吸收电量后还有多少富余。RTE 的 RINGO 试验展示了电池如何缓解局部拥堵，交易收入仍须另行核实。',
		],
	},
	current: {
		label: ['Today · 2026', '当前 · 2026 年'],
		kicker: ['A two-hour battery must secure both grid directions', '两小时电池要核实双向接网能力'],
		thesis: [
			'RTE counted 407 hours of negative prices in the first half of 2026. The 240 MW battery near Reims has started trading, adding competition for those charging windows.',
			'RTE 统计 2026 年上半年有 407 小时出现负电价。兰斯附近的 240 MW 电站已开始交易，低价充电时段的竞争随之加剧。',
		],
		implication: [
			'Match each low-price interval to import headroom and the next discharge opportunity. Deduct any power and energy committed to reserves.',
			'逐段核对低价时的取电余量和随后能否放电，扣除已经承诺用于备用的功率和电量。',
		],
	},
	future: {
		label: ['Plans · 2027–32', '规划 · 2027 至 2032 年'],
		kicker: ['When do grid works change site economics?', '扩网何时会改变项目收益？'],
		thesis: [
			'RTE targets 2028 for the Biscay link and 2029 for additions in the Seine valley. The proposed central reinforcement between Éguzon and Marmagne could start service in 2032 at the earliest.',
			'RTE 预计比斯开湾互联线在 2028 年、塞纳河谷新增工程在 2029 年投运。中部拟建的 Éguzon 至 Marmagne 加强线最早到 2032 年才可能投运。',
		],
		implication: [
			'Compare the signed access terms today with a delayed construction case. A new transfer path may narrow trading spreads before it releases any local connection capacity.',
			'对比当前签约条件和工程延期情景。新增输电通道可能先压缩交易价差，站点可接入容量却未必同步增加。',
		],
	},
};

const point = (id, name, coord, kind, periods, subtype, source, sourceUrl, details) => ({
	id, name, coord, kind, periods, subtype, source, sourceUrl, label: true, size: 1, ...details,
});

const points = [
	point('vingeanne', ['Vingeanne', '万让讷'], [5.37, 47.53], 'node', ['past'],
		['RINGO grid trial', 'RINGO 电网试验'], 'RTE', rte + 'projets/nos-projets/stocker-lelectricite-lexperimentation-ringo-vingeanne', {
			storage: true,
			operatingCapacity: ['12 MW / 24 MWh in the trial', '试验规模 12 MW / 24 MWh'],
			note: ['RTE tested automated charging near wind farms in Côte-d’Or. Its three-site experiment paired local charging with simultaneous discharge elsewhere.',
				'RTE 在科多尔省风场附近测试自动充电。三个站点协同运行，一地吸收富余电量时，另一地同时放电。'],
			investor: ['Ask who orders and pays for congestion relief. The trial demonstrates control capability but does not establish a repeatable tariff.',
				'确认由谁下达疏堵指令、谁付费。试验验证了控制能力，商业项目仍要核实可持续的付费机制。'],
		}),
	point('cernay', ['Cernay-lès-Reims', '兰斯附近塞尔奈'], [4.10, 49.26], 'node', active,
		['Battery in commercial operation', '已商业运行的电池储能'], 'TagEnergy', 'https://tag-en.com/tagenergy-powers-up-frances-largest-battery-storage-facility/', {
			storage: true,
			operatingCapacity: ['240 MW / 480 MWh', '240 MW / 480 MWh'],
			note: ['TagEnergy announced the start of trading on 25 May 2026. This two-hour installation provides an operating benchmark in the Marne department.',
				'TagEnergy 于 2026 年 5 月 25 日宣布电站已开始交易。该两小时项目为马恩省提供了一个在运样本。'],
			investor: ['Separate the date of first trade from reserve qualification. Compare awarded MW and dispatch records before estimating how much reserve demand the site captures.',
				'区分首笔交易与备用认证日期。核对中标功率和调度记录，再估算该站实际取得的备用份额。'],
		}),
	point('chevire', ['Cheviré', '谢维雷'], [-1.61, 47.19], 'node', active,
		['Port battery and asset sale', '港区储能及资产转让'], 'Harmony Energy', 'https://harmonyenergy.co.uk/sale-of-landmark-chevire-battery-storage-project-to-alpiq/', {
			storage: true, labelBelow: true,
			operatingCapacity: ['100 MW / 200 MWh', '100 MW / 200 MWh'],
			note: ['Harmony Energy sold the operating battery at the Port of Nantes Saint-Nazaire to Alpiq. The developer reports three years from development through commissioning.',
				'Harmony Energy 将南特圣纳泽尔港的在运电站出售给 Alpiq。开发商披露项目从开发到投运共历时三年。'],
			investor: ['Check whether connection and optimisation contracts transfer on a sale. This transaction shows a buyer for operating assets without establishing a local price per MW.',
				'核对出售时接网合同与优化合同能否一并转让。该交易表明在运资产有买家，单位 MW 估值仍需价格证据。'],
		}),
	point('saleux', ['Saleux', '萨勒'], [2.24, 49.86], 'node', planned,
		['Battery under commissioning', '调试中的电池储能'], 'Kallista Energy', 'https://www.kallistaenergy.com/stockage-delectricite-par-batteries-inauguration-saleux/', {
			storage: true, planYear: 2027,
			plannedCapacity: ['120 MW / 240 MWh · January 2027 target', '120 MW / 240 MWh，目标 2027 年 1 月投运'],
			note: ['Kallista put investment at about €100m. Its September 2026 inauguration preceded the scheduled start of operations, when ENGIE is due to take over commercial optimisation.',
				'Kallista 披露投资约 1 亿欧元。2026 年 9 月举行揭牌仪式，计划正式投运后由 ENGIE 负责交易优化。'],
			investor: ['Request commissioning acceptance and fee terms. The seven-year optimisation term alone says nothing about the guaranteed annual payment.',
				'索取投运验收及费用条款。七年优化服务期限本身无法确定年度保底金额。'],
		}),
	point('paris', ['Paris region', '巴黎大区'], [2.35, 48.86], 'load', active,
		['Île-de-France demand', '法兰西岛大区负荷'], 'RTE', rte + 'actualites/bilan-electrique-2024-ile-france', {
			companies: ['RTE'],
			demandScale: ['15% of French consumption in 2024', '2024 年占全国用电量的 15%'],
			note: ['In its 2024 regional balance, RTE reported that neighbouring regions supplied 95% of electricity used here. Five data centres were connected to the transmission system at year-end.',
				'RTE 的 2024 年大区报告显示，当地 95% 的用电来自周边地区。年末有五个数据中心已接入输电网。'],
			investor: ['Check whether winter demand limits charging on the proposed feeder. Distinguish data centres already drawing power from pending applications.',
				'检查冬季高负荷时目标馈线能否充电，区分已经用电的数据中心与尚在申请的项目。'],
		}),
	point('lyon', ['Lyon region', '里昂地区'], [4.84, 45.76], 'load', active,
		['Auvergne-Rhône-Alpes', '奥弗涅–罗讷–阿尔卑斯大区'], 'RTE', rte + 'actualites/2026-06-15-bilan-electrique-auvergne-rhone-alpes', {
			companies: ['RTE', 'EDF'],
			demandScale: ['63.3 TWh regional demand in 2025, weather and calendar adjusted', '2025 年大区用电量经气象和日历调整后为 63.3 TWh'],
			note: ['The region generated 119.2 TWh in 2025, led by nuclear and hydro. The regional totals cover a much larger area than Lyon’s urban load.',
				'2025 年全大区发电量为 119.2 TWh，以核电和水电为主。统计范围远大于里昂市区。'],
			investor: ['Use the site’s hourly load and network constraints to test peak shaving. Annual regional output cannot establish the available discharge window.',
				'使用站点逐时负荷和接网限制测算削峰收益。大区全年发电量无法确定可放电时段。'],
		}),
	point('dunkerque', ['Dunkirk', '敦刻尔克'], [2.31, 51.01], 'load', active,
		['Industrial port electrification', '工业港电气化'], 'RTE', 'https://assets.rte-france.com/prod/public/pdf/web_download/public/2026-06/2026-06-18-cp-premiere-pierre-puythouck.pdf', {
			companies: ['Grand Port Maritime de Dunkerque', 'RTE'],
			demandScale: ['4,500 MW in 2040 under RTE’s industrial demand estimate', 'RTE 估算当地工业转型相关负荷到 2040 年达 4,500 MW'],
			note: ['RTE began work in 2026 on Puythouck and two 400 kV lines towards Flandre Maritime. The reinforcement targets 2029, well before the demand projection year.',
				'RTE 于 2026 年启动 Puythouck 变电站及两条通往 Flandre Maritime 的 400 kV 线路工程，目标 2029 年投运，早于远期需求预测年份。'],
			investor: ['Ask industrial users for contracted ramp-up dates. Stress-test the battery if charging limits tighten before local demand reaches the forecast.',
				'核实工业用户签约的用电爬坡时间。若负荷尚未达到预测值、取电限制就已收紧，重新测算电池收益。'],
		}),
	point('fos', ['Fos-sur-Mer', '福斯港'], [4.94, 43.44], 'load', active,
		['South-east industrial demand', '东南部工业负荷'], 'RTE', south, {
			companies: ['RTE', 'Enedis'],
			demandScale: ['About 4 GW of additional regional demand by 2030, projected', '至 2030 年全区域预计新增负荷约 4 GW'],
			note: ['RTE reports over 6 GW of connection requests across the south-east, above its expected load growth. The request total includes transport and buildings as well as industry.',
				'RTE 披露东南部接网申请已超过 6 GW，高于预计新增负荷。申请包括交通、建筑与工业等多个行业。'],
			investor: ['Verify how many hours a flexible connection can be restricted at short notice. Deduct those hours from reserve availability before pricing the site.',
				'查清灵活接入合同允许临时限电的时数，估值前从可交付备用时数中扣减。'],
		}),
	point('flamanville', ['Flamanville', '弗拉芒维尔'], [-1.87, 49.53], 'generation', active,
		['Nuclear generation', '核电'], 'EDF', 'https://www.edf.fr/centrale-nucleaire-flamanville', {
			operatingCapacity: ['Two 1,300 MW units and a 1,600 MW EPR, nameplate', '两台 1,300 MW 机组及一台 1,600 MW 欧洲压水堆，均为铭牌值'],
			note: ['The three reactors bring installed power at this Normandy site to 4.2 GW. Actual injection varies with commissioning tests, maintenance and dispatch.',
				'诺曼底该站三台机组合计装机 4.2 GW。调试、检修和调度都会影响实际上网功率。'],
			investor: ['Compare charging windows with and without the largest unit. Full nameplate generation every night would overstate the available supply.',
				'对比最大机组运行与停机期间的充电窗口。假设每天夜间都满发会高估供应。'],
		}),
	point('civaux', ['Civaux', '西沃'], [0.67, 46.44], 'generation', all,
		['Vienne nuclear station', '维埃纳省核电站'], 'EDF', 'https://www.edf.fr/centrale-nucleaire-civaux', {
			operatingCapacity: ['2 × 1,450 MW electric', '2 × 1,450 MW 电功率'],
			note: ['The two pressurised-water units entered service between 1997 and 1999. Their combined generation reached 19.2 TWh in 2025.',
				'两台压水堆机组在 1997 至 1999 年间投运，2025 年合计发电 19.2 TWh。'],
			investor: ['Separate planned refuelling from unexpected outages in the dispatch history. A short outage-driven spike may disappear in a normal year.',
				'回放调度时区分计划换料与非计划停机。短时故障推高的价格在正常年份可能消失。'],
		}),
	point('saint-nazaire', ['Saint-Nazaire', '圣纳泽尔'], [-2.49, 47.16], 'generation', all,
		['Atlantic offshore wind', '大西洋海上风电'], 'RTE', wind, {
			operatingCapacity: ['480 MW · 80 turbines rated at 6 MW', '480 MW，80 台 6 MW 风机'],
			note: ['Power comes ashore at La Courance and reaches the existing grid through Prinquiau. The offshore generation and the onshore connection have distinct limits.',
				'电力经 La Courance 登陆，再通过 Prinquiau 接入现有电网。海上风电出力和陆上接网容量各有限制。'],
			investor: ['Compare the battery connection point with the wind export constraint. Storage downstream of the constraint may be unable to absorb curtailed output.',
				'核对电池接入点与风电外送瓶颈的相对位置。若电池接在受限线路下游，可能无法吸收被削减的风电。'],
		}),
	point('cestas', ['Cestas', '塞斯塔'], [-0.68, 44.74], 'generation', all,
		['Gironde solar generation', '吉伦特省光伏发电'], 'RTE', history, {
			operatingCapacity: ['300 MW of solar', '光伏装机 300 MW'],
			note: ['RTE connected this solar park in 2015 with a new 225 kV substation and two underground links. The site illustrates the scale of midday injection south of Bordeaux.',
				'2015 年，RTE 通过新建的 225 kV 变电站和两条地下线路接入这座光伏电站。该站体现了波尔多以南午间光伏送出的规模。'],
			investor: ['Check rights to draw from the grid and the meter boundary before modelling shared access. The solar export agreement alone cannot prove charging rights.',
				'模拟共用接网前，先查取电权与计量边界。光伏送电协议本身不能证明电池有权从电网充电。'],
		}),
	point('grand-maison', ['Grand’Maison', '大迈松'], [6.06, 45.15], 'generation', all,
		['Alpine pumped storage', '阿尔卑斯山抽水蓄能'], 'EDF', 'https://www.edf.fr/groupe-edf/agir-en-entreprise-responsable/fondation-et-mecenat-patrimoine-sport/site-edf-grand-maison-hydrelec/amenagement-de-grand-maison', {
			operatingCapacity: ['Up to 1,800 MW in generation mode', '最大发电功率 1,800 MW'],
			note: ['The station entered service in 1987. Its twelve units can start within minutes, providing flexibility in the same hours a battery may target for discharge.',
				'该站于 1987 年投运，12 台机组可在数分钟内启动，能够在电池计划放电的时段提供灵活性。'],
			investor: ['Replay hydro availability during the highest-priced hours. Keep pumping demand separate from the published generation rating.',
				'回放高价时段的水电可用率，抽水负荷与公布的发电功率分开测算。'],
		}),
	point('la-martyre', ['La Martyre', '拉马蒂尔'], [-4.16, 48.45], 'node', planned,
		['Celtic Interconnector · French end', '凯尔特互联线法国端'], 'RTE', rte + 'projets/nos-projets/celtic-interconnector?page=0', {
			planYear: 2028,
			plannedCapacity: ['700 MW · spring 2028 target', '700 MW，目标 2028 年春投运'],
			note: ['The planned 575 km direct-current link connects Brittany with County Cork in Ireland. The French converter is only one of the milestones needed for cross-border trading.',
				'规划中的 575 公里直流线路连接布列塔尼与爱尔兰科克郡。法国换流站完工只是实现跨境交易所需的一个节点。'],
			investor: ['Wait for the commercial start and published trading limits before revising the frequency of low-price hours in Brittany.',
				'待线路商业投运并公布交易限额后，再修订布列塔尼项目可用的低价时数。'],
		}),
];

const link = (id, name, coords, periods, sourceUrl, details) => ({
	id, name, kind: 'route', coords, periods, source: 'RTE', sourceUrl, ...details,
});

const routes = [
	link('cotentin-maine', ['Cotentin–Maine', '科唐坦至曼恩'],
		[[-1.37, 49.19], [-1.28, 48.89], [-1.17, 48.61], [-1.04, 48.27], [-0.99, 48.00]], all, history, {
			endpoints: ['Manche – Mayenne', '芒什省至马耶讷省'],
			operatingCapacity: ['400 kV · 163 km overhead', '400 kV，架空线长 163 公里'],
			note: ['Commissioned in 2013, the line strengthened supply to western France and prepared the network for the Flamanville EPR and offshore generation.',
				'线路于 2013 年投运，加强了法国西部供电能力，并为弗拉芒维尔新核电机组和海上电源接入做准备。'],
			investor: ['Check simultaneous nuclear and wind output against the local export limit. An upstream reinforcement may leave a lower-voltage constraint in place.',
				'对照当地送出上限，复算核电和风电同时高出力的时段。上级电网加强后，低电压等级的线路仍可能受限。'],
		}),
	link('avelin-gavrelle', ['Avelin–Gavrelle', '阿夫兰至加夫雷勒'],
		[[3.08, 50.54], [3.03, 50.45], [2.97, 50.38], [2.89, 50.33]], all,
		rte + 'actualites/la-nouvelle-ligne-electrique-entre-avelin-et-gavrelle-est-operationnelle', {
			endpoints: ['Lille area – Arras area', '里尔至阿拉斯地区'],
			operatingCapacity: ['400 kV · 4,600 MW transfer rating', '400 kV，输电能力 4,600 MW'],
			note: ['The replacement line entered service in December 2021. It raised rated transfer capacity from 1,500 MW to 4,600 MW in a supply area covering more than 530 municipalities.',
				'重建线路于 2021 年 12 月投运，输电能力从 1,500 MW 增至 4,600 MW，涉及超过 530 个市镇的供电。'],
			investor: ['Request spare capacity at the proposed grid bay. Subtracting the two line ratings gives the historical increase, with no assurance that it remains unallocated.',
				'向运营商核实拟接入间隔的剩余容量。新旧线路能力之差仅代表历史增量，其中部分或全部可能已经分配。'],
		}),
	link('eguzon-existing', ['Éguzon–Marmagne · existing', '埃居宗至马尔马涅现有线'],
		[[1.58, 46.44], [1.80, 46.65], [2.00, 46.82], [2.13, 46.96], [2.28, 47.10]], all, central + '?page=1', {
			endpoints: ['Éguzon, Indre – Marmagne, Cher', '安德尔省埃居宗至谢尔省马尔马涅'],
			operatingCapacity: ['400 kV · 2,200 MW after the 2022 upgrade', '400 kV，2022 年升级后为 2,200 MW'],
			note: ['A central north–south path first operated at 1,600 MW in 1959. RTE increased its capacity in 2022 and is studying a separate second line.',
				'这条中部南北向通道在 1959 年投运时输电能力为 1,600 MW。RTE 在 2022 年完成增容，另有第二条线路处于研究阶段。'],
			investor: ['Use the upgraded line as the starting point when replaying historical flows. Test the proposed line only in the expansion case.',
				'以已升级线路为基础回放历史潮流，拟建线仅纳入扩网情景。'],
		}),
	link('wind-landfall', ['Saint-Nazaire offshore export', '圣纳泽尔海上风电送出线'],
		[[-2.49, 47.16], [-2.28, 47.24], [-2.18, 47.30], [-2.08, 47.32], [-2.01, 47.36]], all, wind, {
			endpoints: ['Offshore wind farm – La Courance – Prinquiau', '海上风场经 La Courance 至 Prinquiau'],
			operatingCapacity: ['Two 225 kV circuits for a 480 MW wind farm', '两回 225 kV 线路，服务 480 MW 风场'],
			note: ['The connection combines 33 km of subsea cable with 27 km underground on land. RTE delivered the first link in 2022.',
				'接网路径包括 33 公里海缆和 27 公里陆上地下电缆。RTE 于 2022 年交付首回线路。'],
			investor: ['Check access during a cable outage and the terms for sharing the onshore connection. Dedicated wind export capacity may be unavailable to storage.',
				'核对海缆停运期间的接入条件及陆上接网共用条款。风电专用送出容量未必允许储能使用。'],
		}),
	link('savoie-piemont', ['Savoie–Piedmont', '萨瓦至皮埃蒙特'],
		[[6.07, 45.48], [6.31, 45.34], [6.66, 45.20], [6.73, 45.06], [7.06, 45.12], [7.46, 44.99]], all,
		rte + 'actualites/interconnexion-electrique-france-italie-savoie-piemont-pleinement-operationnelle', {
			endpoints: ['Sainte-Hélène-du-Lac – Piossasco, Italy', '圣埃莱讷迪拉克至意大利皮奥萨斯科'],
			operatingCapacity: ['2 × 600 MW · 190 km underground', '两回各 600 MW，地下线路长 190 公里'],
			note: ['The first circuit entered service in November 2022 and the second in August 2023. Together they added 1,200 MW of exchange capability with Italy.',
				'首回线路于 2022 年 11 月投运，第二回于 2023 年 8 月投运，合计新增法意交换能力 1,200 MW。'],
			investor: ['Compare French discharge prices in hours with high and low exports. An Italian price premium reaches the battery only through its actual trading arrangements.',
				'比较高、低外送时段的法国放电价格。能否取得意大利市场溢价须以电站实际交易安排为准。'],
		}),
	link('pyrenees', ['Eastern Pyrenees', '东比利牛斯互联线'],
		[[2.81, 42.75], [2.84, 42.58], [2.85, 42.43], [2.95, 42.23]], all,
		'https://www.ree.es/es/transporte-electricidad/proyectos-transporte/interconexion-electrica-subterranea-espana-francia', {
			source: 'Red Eléctrica',
			endpoints: ['Baixas – Santa Llogaia, Spain', '拜萨斯至西班牙圣略加亚'],
			operatingCapacity: ['2,800 MW across the border after commissioning in 2015', '2015 年投运时全边境交换能力增至 2,800 MW'],
			note: ['Red Eléctrica reports that this underground link doubled border exchange capability in October 2015. The crossing includes an 8.5 km tunnel.',
				'西班牙电网运营商披露，该地下线路在 2015 年 10 月投运时使两国边境总交换能力翻倍。跨山段包括一条 8.5 公里的隧道。'],
			investor: ['Use published hourly transfer limits for price analysis. Do not add the historical border total to individual cable ratings.',
				'分析价格时采用逐时公布的交换限额，避免把历史边境总能力与单条线路容量相加。'],
		}),
	link('biscay', ['Bay of Biscay link', '比斯开湾互联线'],
		[[-0.41, 45.08], [-0.72, 45.02], [-1.23, 44.86], [-1.52, 44.55], [-1.55, 44.03], [-1.44, 43.64], [-2.09, 43.55], [-2.88, 43.48], [-2.87, 43.36]], planned,
		submarine, {
			planYear: 2028,
			endpoints: ['Cubnezais – Gatika, Spain', '屈布讷泽至西班牙加蒂卡'],
			plannedCapacity: ['5,000 MW total French–Spanish exchange capacity targeted', '投运后法西边境总交换能力目标 5,000 MW'],
			note: ['Marine cable laying began in May 2026. RTE targets early 2028 for operation. The 5 GW figure covers the whole border including existing routes.',
				'海缆于 2026 年 5 月开始铺设。RTE 的投运目标为 2028 年初。5 GW 目标已包含既有通道，覆盖整条法西边境。'],
			investor: ['Run both a delay case and a high-import case during Spanish solar hours. Recalculate the French charge price before increasing expected cycles.',
				'分别测算工程延期和西班牙光伏高发时段大量进口的情景。上调预期循环次数前，先复算法国充电价格。'],
		}),
	link('seine', ['Seine valley reinforcement', '塞纳河谷加强工程'],
		[[0.72, 49.36], [0.57, 49.50], [0.40, 49.50], [0.32, 49.50]], planned,
		rte + 'actualites/2026-12-03-boucles-seine-mise-servitude', {
			planYear: 2029,
			endpoints: ['Rougemontier – Roseaux – Noroit', '鲁日蒙捷经 Roseaux 至 Noroit'],
			plannedCapacity: ['Two 400 kV overhead circuits and a double 225 kV underground link', '双回 400 kV 架空线及双回 225 kV 地下线'],
			note: ['RTE’s December 2026 update targets 2029 for the stations at Saint-Jean-de-Folleville and Sandouville and the associated lines. The two sections operate at different voltages.',
				'RTE 在 2026 年 12 月更新中将两座新站及配套线路的目标时间列为 2029 年。两段线路分别采用不同电压等级。'],
			investor: ['Check both construction milestones and transformer capacity at Roseaux. A finished overhead section alone may leave a port-side site waiting for power.',
				'核对两段工程节点和 Roseaux 变压器容量。若仅完成架空段，港区站点仍可能无法送电。'],
		}),
	link('jonquieres-fos', ['Jonquières–Feuillane', '容基耶尔至弗亚讷'],
		[[4.56, 43.83], [4.60, 43.71], [4.64, 43.64], [4.80, 43.55], [4.94, 43.44]], planned,
		rte + 'actualites/2026-12-08-feuillane-jonquieres-enquete-publique-poursuit', {
			planYear: 2030,
			endpoints: ['Jonquières-Saint-Vincent – Fos-sur-Mer', '容基耶尔圣樊尚至福斯港'],
			plannedCapacity: ['Proposed 400 kV route · 2030 regional planning horizon', '拟建 400 kV 线路，区域规划展望至 2030 年'],
			note: ['RTE extended the public inquiry to 23 December 2026. The project aims to support industrial electrification and security of supply across the south-east.',
				'RTE 将公众调查延长至 2026 年 12 月 23 日。工程旨在支持东南部工业电气化，提升区域供电保障能力。'],
			investor: ['Require approval, construction dates and an updated connection offer. Keep the proposed corridor out of firm site access until all three are confirmed.',
				'取得工程批复、施工日期和更新后的接网要约。在三项均确认之前，不把拟建线路计入站点固定容量。'],
		}),
	link('eguzon-new', ['Second Éguzon–Marmagne line', '埃居宗至马尔马涅新增线'],
		[[1.58, 46.44], [1.64, 46.69], [1.76, 46.79], [2.04, 47.03], [2.28, 47.10]], planned,
		central, {
			planYear: 2032,
			endpoints: ['Éguzon – Marmagne via the Châteauroux area', '埃居宗经沙托鲁地区至马尔马涅'],
			plannedCapacity: ['Proposed additional transfer capability of 5,400 MW', '拟新增输电能力 5,400 MW'],
			note: ['Consultation in autumn 2026 covered options for about 100 km of new 400 kV overhead line. RTE indicates 2032 at the earliest, subject to industrial demand. The map joins the regions schematically.',
				'2026 年秋季就约 100 公里的新增 400 kV 架空线方案征询意见。RTE 预计最早 2032 年投运，取决于工业发展。地图仅示意沿线区域。'],
			investor: ['Stress-test the value of local flexibility after reinforcement and obtain a project-specific date before assuming any new charging headroom.',
				'测算扩网后局部灵活性服务的价值变化，取得项目专属接网日期后再计入新增取电余量。'],
		}),
];

const overview = [
	{
		title: ['A nuclear and hydro system with large exports', '核电、水电与大规模外送'],
		body: [
			'France generated 547.5 TWh in 2025, including 373.0 TWh nuclear and 62.4 TWh hydro. RTE reported 95.2% low-carbon generation and 92.3 TWh of net exports. Exports to Italy alone reached a net 26.2 TWh.',
			'2025 年法国发电 547.5 TWh，其中核电 373.0 TWh、水电 62.4 TWh。RTE 披露低碳电源占发电量的 95.2%，净出口达 92.3 TWh，其中对意大利净出口 26.2 TWh。',
		],
		publisher: 'RTE', url: 'https://analysesetdonnees.rte-france.com/bilan-electrique-2025/synthese',
	},
	{
		title: ['More negative prices in early 2026', '2026 年上半年负电价时数增加'],
		body: [
			'In the first half of 2026, generation reached 284.3 TWh and weather- and calendar-adjusted consumption was 230.6 TWh. Negative prices lasted 407 hours, up from 363 a year earlier. Check consecutive low-price intervals and subsequent sale prices before counting a two-hour cycle.',
			'2026 年上半年法国发电 284.3 TWh，经气象和日历调整的用电量为 230.6 TWh。负电价时数由上年同期 363 小时增至 407 小时。测算两小时电池能完成几次循环，还要核对低价时段是否连续及随后能卖出的价格。',
		],
		publisher: 'RTE', url: 'https://assets.rte-france.com/prod/public/2026-07/2026-07-16-bilan-semestre1-synthese.pdf',
	},
	{
		title: ['How fast can competition grow?', '竞争容量能多快投运？'],
		body: [
			'RTE’s December 2026 update puts operating stationary batteries at roughly 2 GW. Projects with reserved access total about 15 GW. Track investment decisions and actual commissioning, then check reserve certification before forecasting additional competing MW.',
			'RTE 在 2026 年 12 月披露，固定式电池在运规模约 2 GW，已预留接网容量的项目约 15 GW。预估新增竞争容量时应跟踪投资决策、实际投运和备用认证进度。',
		],
		publisher: 'RTE', url: 'https://assets.rte-france.com/prod/public/2026-12/2026-12-02-dossier-fe-point-etape.pdf#page=39',
	},
	{
		title: ['What does a transmission application secure?', '向输电网申请接入能拿到什么？'],
		body: [
			'RTE asks for forms D1 and D2 and proof of a €42,000 payment before VAT (€50,400 including VAT). A complete filing normally leads to a technical and financial offer within three months. The applicant then has three months to accept. Check the study deposit, site control and project milestones separately from the final connection cost and energisation date.',
			'申请 RTE 输电接网须提交 D1、D2 表格及付款证明，申请款为税前 42,000 欧元，含税 50,400 欧元。材料齐备后通常三个月内出具技术与财务要约，申请人有三个月接受。还须分别核实研究预付款、土地权利和开发进度，最终接网成本与送电日期以项目文件为准。',
		],
		publisher: 'RTE', url: services + 'raccorder-une-installation-au-RPT.html',
	},
	{
		title: ['Can the site use the full capacity?', '站点能否使用全部容量？'],
		body: [
			'Across the south-east, RTE’s proposed programme would accommodate 3,700 MW of firm demand and another 1,900 MW subject to real-time limits. Apply those figures only at programme level. Test the import and export schedule in the individual connection offer against reserve commitments.',
			'按 RTE 东南部扩网方案，全区域可接纳 3,700 MW 固定负荷，另有 1,900 MW 须接受实时调节。这些是区域方案数据。具体储能项目要逐时核对接网要约中的取电与送电限制能否满足备用承诺。',
		],
		publisher: 'RTE', url: south,
	},
];

export default {
	defaultSelectedId: 'cernay',
	periods, points, routes, overview,
	source: 'RTE',
	sourceUrl: development,
	scope: [
		'Selected locations and corridors in continental France and across its borders. Coordinates and paths are approximate. Historical assets may remain visible in later periods. Future dates are targets. Line ratings, demand forecasts and reserved access do not establish spare capacity or a connection right.',
		'选取法国欧洲大陆本土及跨境通道的代表性地点和线路，坐标与路径均为示意。部分历史资产在后续时期继续显示。未来年份为规划目标。线路能力、负荷预测及预留接网规模均不能证明站点仍有可用容量或已经取得接网权。',
	],
};
