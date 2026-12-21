import { h } from '../utils/dom.js';
import { L } from '../app/i18n.js';
import { marketLesson } from '../storage/entry.js';

// Frame the exercise as a question. The simulation owns the assumptions
// and settlement results and loads only after a reader opens it.
const questions = {
	nl: ['Can the battery meet a second call before its next charging window?', '下次允许充电前，电池还能接第二次调用吗？'],
	gr: ['What trading margin remains before support is settled?', '结算支持款前，交易本身能留下多少毛利？'],
	pt: ['If the evening peak is inaccessible, what sale price covers charging?', '错过晚高峰，卖价还要多高才能收回购电成本？'],
	cl: ['Can a narrower spread at the same bus still cover losses?', '同一母线的价差收窄后，还能覆盖损耗吗？'],
	wa: ['How much power can the battery sustain throughout the peak?', '整个高峰时段内，电池能持续输出多少功率？'],
	nem: ['Can the same midday purchase and evening sale lose money on another day?', '午间买电、晚间卖电，换一天照做会亏钱吗？'],
	gb: ['How does the delivery period affect the fast response fee?', '换个交付时段，快速响应服务费会变多少？'],
	de: ['How much of a wind shortfall can a battery cover intraday?', '风电出力不足，电池通过日内交易能补上多少缺口？'],
	it: ['How does a longer delivery window change the power a battery can offer?', '交付时间拉长后，电池能承诺的功率如何变化？'],
	ie: ['If frequency drops, how much extra power can the battery deliver?', '频率下跌时，电池还能额外送出多少功率？'],
	ro: ['How much of the day-ahead price spread survives round-trip losses?', '扣除充放电损耗，日前买卖价差还剩多少？'],
	pl: ['After scheduling a sale, how much power is left for upward regulation?', '排定售电后，还能预留多少功率用于向上调节？'],
	jp_tokyo: ['How much does the same day-ahead trade earn on different days in Tokyo?', '东京的同一组日前交易，不同日期的毛差有多大？'],
	jp_kyushu: ['What evening price would cover the cost of charging in Kyushu?', '九州的晚间电价要多高，才能收回充电成本？'],
	jp_hokkaido: ['Would a narrower price spread still cover battery losses in Hokkaido?', '北海道的价差收窄后，还能覆盖充放电损耗吗？'],
	pjm: ['How much power can the battery deliver through a long peak?', '高峰持续时间拉长后，电池能维持多大出力？'],
	ercot: ['If the battery sells more power, how much is left for reserves?', '售电计划增加后，还能为备用留出多少功率？'],
	caiso: ['If the battery sells energy early, can it still cover the evening peak?', '电池提前卖电后，还够晚高峰按约交付吗？'],
	fi: ['Can the battery earn a reserve fee without discharging?', '电池没有放电，也能收到备用容量费吗？'],
	ca_on: ['How many megawatts can the same battery promise under different contract durations?', '合同约定的放电时长不同，同一块电池能承诺多少兆瓦？'],
	sa: ['How much energy must the battery recover between dispatch calls?', '两次调度之间，电池需要补充多少电量？'],
	es: ['What evening price covers the cost of storing midday solar power?', '午间光伏电量存到晚间再卖，电价要多高才能收回购电成本？'],
};

export function tradingExercise(market) {
	const { id, name } = market.manifest;
	const question = questions[id];
	if (!question) return null;
	const link = marketLesson(id, true);
	if (!link) return null;
	link.replaceChildren(
		h('span', { class: 'strategy-question' }, h('small', {}, L(name)), L(question)),
		h('span', { class: 'strategy-action' }, link.textContent),
	);
	return link;
}
