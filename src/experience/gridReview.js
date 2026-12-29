// The review date applies to public evidence, never to the geometry or to real-time dispatch.
export const gridReviewDate = '2026-12-14';
export const gridReviews = {
  se: {
    checkedOn: '2026-12-29',
    url: 'https://www.svk.se/nordsyd',
    note: ['NordSyd will change transfer limits across SE2–SE3 in stages. Use the limits in force for each trading day.',
      'NordSyd 将分阶段改变 SE2 与 SE3 之间的输电能力。测算须采用各交易日生效的限额。'],
  },
  dk: {
    checkedOn: '2026-12-29',
    url: 'https://en.energinet.dk/media/z4ilcceo/product-overview-dk1-and-dk2.pdf',
    note: ['Check the connection area first. The Great Belt link joins two areas with different reserve products.',
      '大贝尔特海峡联络线两端适用的备用产品不同，须先核对项目的接网分区。'],
  },
  fr: {
    checkedOn: '2026-12-29',
    url: 'https://www.services-rte.com/fr/decouvrez-nos-offres-de-service/consulter-les-capacites-daccueil-pour-les-installations-de-stockage.html',
    note: ['Check both withdrawal and injection at the selected substation against the latest RTE connection offer.',
      '选定变电站后，用最新的 RTE 接网要约分别核实取电与送电能力。'],
  },
  nz: {
    checkedOn: '2026-12-29',
    url: 'https://www.transpower.co.nz/hvdc-upgrade',
    note: ['Test the Cook Strait cable replacement and converter controls on separate schedules.',
      '分别按库克海峡电缆更换和换流站控制系统升级的时间表复算。'],
  },
  wa: {
    url: 'https://letstalkpower.westernpower.com.au/clean-energy-link-north/northern-terminal-expansion-reaches-major-milestone',
    note: ["Northern Terminal works are progressing. The expansion is excluded from operating capacity.","北部终端仍在扩建，新增容量未计入在运能力。"],
  },
  nem: {
    url: 'https://www.aemo.com.au/initiatives/major-programs/nem-reform-program/nem-reform-program-initiatives/project-energyconnect-market-integration-project',
    note: ["The Buronga–Wagga Wagga section was energised in November. Further transfer capacity depends on testing.","布龙加至瓦加瓦加段已于 11 月送电，后续增容仍取决于测试。"],
  },
  gb: {
    url: 'https://www.neso.energy/publications/electricity-ten-year-statement-etys/electricity-transmission-network-requirements/scottish-boundaries',
    note: ["B6 is the transfer boundary between Scotland and England. Several circuits cross it.","B6 是苏格兰与英格兰的输电断面，多条线路共同承担跨区输电。"],
  },
  de: {
    url: 'https://www.netzausbau.de/vorhaben3',
    checks: [
      ['SuedLink 4', 'https://netzausbau.de/Vorhaben/ansicht/de.html?gruppe=bbplg&nummer=4'],
      ['SuedOstLink+', 'https://www.netzausbau.de/vorhaben5a-f-bfp'],
      ['Bornholm', 'https://www.50hertz.com/en/Grid/Griddevelopement/Offshoreprojects/BornholmEnergyIsland/'],
    ],
    note: ['The operating layer excludes SuedLink, SuedOstLink+ and the planned Bornholm link.', '现状图已排除尚未投运的 SuedLink、SuedOstLink+ 和博恩霍尔姆互联工程。'],
  },
  it: {
    url: 'https://www.terna.it/en/projects/tyrrhenian-link/timeline',
    checks: [
      ['Arsiero–Caldonazzo', 'https://download.terna.it/terna/Terna_PdS_2025_Avanzamento_Piani_Sviluppo_precedenti_Avanzamento_Nord_Est_8dd62f39a508d16.pdf#page=71'],
      ['Arsiero–Asiago', 'https://download.terna.it/terna/0000/1205/57.PDF#page=47'],
    ],
    note: ['The map excludes unconfirmed 500 kV lines near Arsiero. Cable installation alone does not establish transfer capacity between the islands.', '已排除阿尔谢罗附近电压存疑的线路。岛间海缆完成铺设，仍须核实可用输送能力。'],
  },
  ie: {
    url: 'https://www.eirgrid.ie/grid/how-grid-works/irelands-grid',
    note: ["The existing north–south link is separate from the proposed second 400 kV line.","现有南北联络线与新增的第二条 400 千伏互联工程分开显示。"],
  },
  ro: {
    url: 'https://transelectrica.ro/documents/10179/25023482/Raport_ASF_T3_2026_RO.pdf/f0c95559-4c63-4829-af55-888e5bfe67e3#page=30',
    note: ["Reșița’s new substation opened in May. The western ring and eastern upgrades have separate completion dates.","雷希察新变电站已于 5 月落成，西部环网和东部增容工程需分段核对进度。"],
  },
  pl: {
    url: 'https://www.pse.pl/documents/20182/51490/informacja_o_dostepnosci_mocy_przylaczeniowej_do_sieci_przesylowej.pdf/81835e70-c6bb-4ed1-8154-1959a45b44f1?safeargs=76657273696f6e3d312e3533#page=10',
    note: ["The 2026 network diagram locates the coastal and inland routes. Connection headroom is a separate check.","2026 年电网图展示沿海与内陆通道，可接入容量须另行核实。"],
  },
  jp_tokyo: {
    url: 'https://www4.tepco.co.jp/pg/consignment/system/information/index-j.html',
    note: ["The operator publishes measured flows and forecasts separately. The map shows regional connections only.","运营商分别发布实测与预测潮流，图中仅表示区域联络关系。"],
  },
  jp_kyushu: {
    url: 'https://www.kyuden.co.jp/td/service/wheeling/disclosure.html',
    note: ["Use the operator’s forecast flow maps to check constraints on each side of the Kanmon link.","核对关门联络线两端的拥堵情况时，请查看运营商的预测潮流图。"],
  },
  jp_hokkaido: {
    url: 'https://www.hepco.co.jp/network/con_service/public_document/bid_info.html',
    note: ["The existing Honshu connection is shown separately from its planned expansion.","现有对本州联络线与后续扩建分开显示。"],
  },
  pjm: {
    url: 'https://www.pjm.com/library/maps',
    note: ["These paths show regional transfers. Access to the operator’s detailed circuit map requires a login.","图示跨区输电方向，运营商的详细线路图需登录后查看。"],
  },
  ercot: {
    url: 'https://www.ercot.com/files/docs/2026/05/22/5.6-26RPG001-LCRA-TSC-and-CEHE-Euclid-765-kV-Substation-and-Transmission-Line-Addition-Planning-Group-RPG-Project.pdf#page=2',
    note: ["The Euclid 765 kV expansion is a development project. The map shows established transfer corridors.","Euclid 的 765 千伏扩建仍属工程项目，图中只示意既有输电走廊。"],
  },
  caiso: {
    url: 'https://www.caiso.com/documents/board-approved-2025-2026-transmission-plan-appendix-a-system-data.pdf#page=6',
    note: ["Path 26 links northern and southern California. Its available transfer level changes with operating conditions.","Path 26 连接加州南北，可用输送能力随运行条件变化。"],
  },
  fi: {
    url: 'https://www.fingrid.fi/en/aurora-line',
    note: ["Aurora Line now connects northern Finland to Sweden via Keminmaa. P1 measures flows within Finland.","Aurora 已经由凯明马连接芬兰北部和瑞典，P1 则衡量芬兰境内的输电。"],
  },
  ca_on: {
    url: 'https://www.ieso.ca/-/media/Images/Maps/OES/index.html',
    note: ["Only southern Ontario interfaces are shown. The operator’s map covers the full province.","图中仅展示安大略南部的输电断面，运营商地图覆盖全省。"],
  },
  nl: {
    checkedOn: '2026-12-21',
    url: 'https://www.acm.nl/nl/publicaties/tarievenbesluit-tennet-2027',
    note: ["Network tariffs distinguish contracted capacity from measured peak use. Check the connection voltage and the tariff year together.","电网费用区分合同容量和实测峰值。核对接入电压和适用费率年度。"],
  },
  gr: {
    checkedOn: '2026-12-21',
    url: 'https://www.admie.gr/en/grid/description/asset-management-data',
    note: ["The mainland grid includes 400 and 150 kV assets. An island link does not establish local headroom.","大陆电网包含400和150千伏设备。海岛互联不能证明当地有接入余量。"],
  },
  pt: {
    checkedOn: '2026-12-21',
    url: 'https://www.ren.pt/en-gb/activity/electricity',
    note: ["The map simplifies mainland transmission links. A tender lot needs a separate check of both operating directions.","地图简化了大陆输电联系。各标段须单独核对充电和放电两个方向的约束。"],
  },
  cl: {
    checkedOn: '2026-12-21',
    url: 'https://www.coordinador.cl/wp-content/uploads/2026/11/Anexo-III-Analisis-del-Diagnostico-Zonal-PET-2027.pdf#page=7',
    note: ["The north–central axis is schematic. Check flows and marginal costs at the actual settlement bus.","南北主轴为示意。应在实际结算母线核对潮流与边际成本。"],
  },
  sa: {
    url: 'https://www.se.com.sa/en/News/CorporateNews/CorporateNews56',
    note: ["Regional connections are indicative. The 2026 expansion update does not locate individual circuits.","仅示意分区联络关系，2026 年扩建进展未列出每条线路的具体走向。"],
  },
  es: {
    url: 'https://www.ree.es/es/transporte-electricidad/proyectos-transporte/mapa-proyectos',
    note: ["Only mainland corridors are shown. Use the project map to distinguish new works from existing lines.","仅展示西班牙本土通道，可在运营商工程地图中区分新增工程与现有线路。"],
  },
};
