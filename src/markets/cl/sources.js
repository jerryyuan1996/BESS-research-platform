import { researchSource as ref } from '../_shared/researchMarket.js';
import { CL_CITATION as CONSTRAINT_SOURCE } from '../constraintCitations.js';

// Dates on live series are review cutoffs. The locator identifies the underlying period.
export const SRC = {
  rule: ref("Diario Oficial · DS 70", "2024-06-05", "Art. 1 transitorio",
    "https://www.diariooficial.interior.gob.cl/publicaciones/2024/06/05/43868/01/2501270.pdf",
    ["Initial storage power and transition period","储能初始功率与过渡期"], { format: 'PDF' }),
  accreditation: ref("Coordinador · Potencia 2026", "2026", "Preliminary calculations",
    "https://www.coordinador.cl/mercados/documentos/potencia-de-suficiencia/calculo-preliminar-de-potencia-de-suficiencia/2026-calculo-preliminar-de-potencia-de-suficiencia/",
    ["Preliminary adequacy accreditation files","充裕容量初步核定文件"]),
  monthly: ref("CNE · Reporte mensual", "2026-11", "Oct 2026, SEN",
    "https://www.cne.cl/wp-content/uploads/2026/11/RMensual_v202611.pdf",
    ["Monthly marginal costs by bus and market price","母线月均边际成本与市场均价"], { format: 'PDF' }),
  interval: ref("Coordinador · Costos marginales", "2024-07-15", "CMg online, effective date",
    "https://www.coordinador.cl/costos-marginales/",
    ["Quarter-hour prices used for settlement","结算用十五分钟边际成本"]),
  curtailment: ref("Coordinador · ERV 2026", "2026-11", "Monthly workbooks",
    "https://www.coordinador.cl/operacion/documentos/reducciones-de-generacion-renovable/reducciones-erv-2026/",
    ["Monthly renewable reductions","月度新能源限发量"]),
  stock: ref("Coordinador · Fortaleza de la red", "2026-11-24", "Sep 2026, p.4",
    "https://www.coordinador.cl/wp-content/uploads/2026/11/2026-11-24-PPT-FORTALEZA-DE-LA-RED-SEMINARIO-UTFSM-GUACOLDA_rev2-3.pdf",
    ["Installed SEN battery power","全国系统电池装机功率"], { format: 'PDF' }),
  operation: ref(CONSTRAINT_SOURCE.file, "2026-11-30", "Generación por fuente, reducción acumulada",
    CONSTRAINT_SOURCE.url,
    ["Battery generation and year-to-date curtailment","电池发电量及年内累计弃电"], { format: 'PDF' }),
  service: ref("Coordinador · SSCC", "2026-12-21", "Servicios complementarios",
    "https://www.coordinador.cl/servicios-complementarios-sscc/",
    ["Procurement and service requirements","辅助服务采购与要求"]),
  corridor: ref("Coordinador · Kimal–Lo Aguirre", "2026", "Equipment milestone",
    "https://www.coordinador.cl/novedades/coordinador-electrico-verifica-cumplimiento-de-hito-relevante-del-desarrollo-del-proyecto-kimal-lo-aguirre/",
    ["Design power and equipment milestone","设计容量与设备里程碑"]),
  schedule: ref("Coordinador · RBN9", "2026-10", "Sep–Oct 2026, p.6",
    "https://www.coordinador.cl/wp-content/uploads/2026/12/RBN9-rev.0.pdf#page=6",
    ["Planned line commissioning date","输电线路计划投运日"], { format: 'PDF' }),
};
export const sources = SRC;
export default SRC;
