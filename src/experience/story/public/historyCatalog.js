/* This flag preserves original history provenance and the absence of a legacy
   investor Story. The 14 Nov public value/revenue reading covers all 18 markets. */
import { PUBLIC_CATALOG, PUBLIC_VERSION } from './catalog.js';
const only = (history) => ({ version: PUBLIC_VERSION, historyOnly: true, status: 'existing-research-history', history });
export const HISTORY_ONLY_CATALOG = {
	ca_on: only(['2023 · The first storage procurements', '2023年 · 首批储能采购']),
	nl: only(["2023 · Large batteries reach 229 MW","2023年 · 大型电池装机达229兆瓦"]),
	gr: only(["2023 · The first storage auction","2023年 · 首轮储能招标"]),
	pt: only(["2025 · Two Iberian price zones","2025年 · 伊比利亚两个报价区"]),
	cl: only(["June 2024 · A duration rule for storage","2024年6月 · 储能按时长认定初始功率"]),
	sa: only(['November 2024 · SPPC opens Group 1', '2024年11月 · SPPC启动第一组']),
	es: only(['2023 · Spreads before batteries', '2023年 · 储能出现前的价差']),
};
export const PUBLIC_READING_CATALOG = { ...PUBLIC_CATALOG, ...HISTORY_ONLY_CATALOG };
