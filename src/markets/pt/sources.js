import { researchSource as ref } from '../_shared/researchMarket.js';
import { PT_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

// Dates on live series are review cutoffs. The locator identifies the underlying period.
export const SRC = {
  siteCost: ref('EDP · co-located storage', '2026-12-22', 'Published budget, review date',
    'https://edp.com/en/innovation/innovation-projects/bess-cerca-co-located-energy-storage-project',
    ['Co-located works benchmark before standalone grid adjustments', '共址工程预算参照，独立接网另作调整'], { issuer: true, format: 'HTML', checked: '2026-12-22' }),
  prices: ref('OMIE · marginalpdbc', '2025-12-31', 'Portugal, price file',
    'https://www.omie.es/es/file-download?parents=marginalpdbc&filename=marginalpdbc_20251231.1',
    ['Portuguese day-ahead price column, before trading costs and site constraints', '葡萄牙日前价格列，未扣交易成本及场站限制'], { format: 'TXT', checked: '2026-12-22' }),
  stock: ref('REN · Balanço mensal', '2026-11', 'Potência instalada, Baterias / Bombagem',
    'https://datahub.ren.pt/pt/eletricidade/balanco-mensal',
    ['Installed battery and pumping power', '电池装机与抽水功率'], { frequency: 'Monthly' }),
  auction: ref("OMIP · Armazenamento Autónomo", "2026-12-14", "Auction notice and updates",
    "https://www.omip.pt/pt/leilao-de-armazenamento-autonomo",
    ["National volume and document versions","全国上限与文件版本"]),
  procedure: ref(CONSTRAINT_SOURCE.file, "2026-10-26", "Art. 14, pp.16–17, 26, 34–36",
    CONSTRAINT_SOURCE.url,
    ["Security, payment, lots and access limits","担保、付款、标段与接网限制"], { format: 'PDF' }),
  terms: ref("OMIP · Caderno de Encargos", "2026-10-26", "Clauses 6–7",
    "https://www.omip.pt/sites/default/files/2026-10/caderno-de-encargos_armazenamento-autonomo.pdf",
    ["Transfer and control restrictions","转让及控制权限制"], { format: 'PDF' }),
  correction: ref("OMIP · Anexo II", "2026-11-27", "Item 7, p.3",
    "https://www.omip.pt/sites/default/files/editor-files/anexo-ii-lapsos-e-omissoes_autonomo.pdf#page=3",
    ["Corrected discharge requirement","更正后的放电时长要求"], { format: 'PDF' }),
  faq: ref("OMIP · FAQ", "2026-12-14", "AA001, p.2",
    "https://www.omip.pt/sites/default/files/editor-files/anexo-i-faq_autonomo.pdf",
    ["Indicative timetable and bid notice","暂定日程及竞价通知"], { format: 'PDF' }),
  capacity: ref("Portugal · Governo", "2026-12-02", "Capacity mechanism",
    "https://portugal.gov.pt/pt/gc25/comunicacao/comunicados/portugal-entrega-a-comissao-europeia-pre-notificacao-do-mecanismo-de-capacidade-eletrica-",
    ["Pre-notification and proposed first auction","预通知及首轮招标计划"]),
  market: ref("OMIE · Resultados 2025", "2025", "Portugal, p.1",
    "https://www.omip.pt/sites/default/files/2026-01/omie_resultados_mercado_2025_pt.pdf#page=1",
    ["Annual price convergence in Iberia","葡西分区价格趋同情况"], { format: 'PDF' }),
  schema: ref("OMIE · Ficheiros", "2025-09", "§5.1.1.1",
    "https://www.omie.es/sites/default/files/2025-09/formato_ficheros_inf_pub_137_1.pdf",
    ["Different columns for Portuguese and Spanish prices","葡萄牙和西班牙分区价格字段"], { format: 'PDF' }),
  hydro: ref("REN · Dados Técnicos 2025", "2025", "Consumo para armazenamento",
    "https://www.ren.pt/media/2cbfm5p4/ren-dados-te-cnicos-2025.pdf",
    ["Pumping demand and output","抽蓄用电与发电量"], { format: 'PDF' }),
};
export const sources = SRC;
export default SRC;
