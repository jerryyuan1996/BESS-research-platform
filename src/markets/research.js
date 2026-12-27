// Public research coverage is independent of the investment model. These markets
// have a geographic focus and cited evidence, with no assumed project or rating.
export const researchMarkets = [
	{
		id: 'se', slug: 'sweden', name: ['Sweden', '瑞典'], currency: 'SEK', region: 'europe',
		coordinates: [15.5, 61.4], span: 18,
		focus: ['Bidding areas and frequency reserves', '分区电价与调频备用'],
		load: () => import('./se/profile.js'),
	},
	{
		id: 'dk', slug: 'denmark', name: ['Denmark', '丹麦'], currency: 'DKK', region: 'europe',
		coordinates: [9.5, 56.1], span: 6,
		focus: ['DK1 and DK2 reserve markets', 'DK1 与 DK2 备用市场'],
		load: () => import('./dk/profile.js'),
	},
	{
		id: 'fr', slug: 'france', name: ['France', '法国'], currency: 'EUR', region: 'europe',
		coordinates: [2.4, 46.6], span: 13,
		focus: ['Operating batteries and grid reservations', '在运电池与接网预留容量'],
		load: () => import('./fr/profile.js'),
	},
	{
		id: 'nz', slug: 'new-zealand', name: ['New Zealand', '新西兰'], currency: 'NZD', region: 'apac',
		coordinates: [172.8, -41.2], span: 16,
		focus: ['Nodal prices and charging dispatch', '节点电价与充电调度'],
		load: () => import('./nz/profile.js'),
	},
];
