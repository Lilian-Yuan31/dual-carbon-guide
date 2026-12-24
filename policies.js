// 一个版本对应一次人工核查。复核后单独更新 checked，保留历史版本。
const policies = [
{
 id:'eu-downstream',region:'欧盟',status:'立法中',checked:'2026-12-24',
 title:'洗衣机也要算碳？看懂 CBAM 扩围临时协议',
 scope:'拟进口相关钢铝密集型下游商品的欧盟进口商，以及为其提供材料数据的供应商。',
 what:'把钢铝加工成成品再进口，也可能被纳入。理事会说的是 417 项下游商品。妥协文本列出全自动洗衣机（8450 11），也列出含钢或铝的特定洗衣机零件（ex 8450 90 00）。ex 表示只覆盖编码下的一部分。不能据此认定有 417 个完整税号，逐项数量待核实。',
 published:'2026-12-01 临时协议公告（996/26）',effective:'尚未确认正式通过及公报刊登，无确定生效日',
 applies:'拟自 2028-01-01 扩围，不能用作当前申报清单。',
 note:'2026-12-09 常驻代表委员会认可妥协文本，12-10 欧洲议会相关委员会批准谈判文本。程序 2025/0419(COD) 仍待议会一读立场。后续需核对两机构正式通过的文本及欧盟公报。',
 sources:[['理事会公告','https://www.consilium.europa.eu/en/press/press-releases/2026/12/01/carbon-border-adjustment-mechanism-council-and-parliament-strike-deal-on-stronger-rules/pdf/'],['16912/26 妥协文本及清单','https://data.consilium.europa.eu/doc/document/ST-16912-2026-INIT/en/pdf'],['欧洲议会立法进度','https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2025%2F0419%28COD%29']]
},
{
 id:'cn-year',region:'中国',status:'年度安排',checked:'2026-12-24',title:'谁要在 2026 年底前交配额？',
 what:'全国碳市场按年度结账。主管部门要组织重点排放单位交回对应数量的配额。这次交的是上一年度的账。',
 scope:'发电、钢铁、水泥、铝冶炼四个行业的重点排放单位及省级生态环境主管部门。普通家庭无需交配额。',
 published:'2026-02-09（官网生成日期）',effective:'通知未单列生效日',applies:'2026-12-31 前完成 2025 年度配额清缴。2027 年度名录另看附件 1。',
 sources:[['生态环境部 · 环办气候函〔2026〕32号','https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202602/t20260209_1143900.html']]
},
{
 id:'eu-registry',region:'欧盟',status:'已生效',checked:'2026-12-24',title:'12 月 1 日还有一件事，谁能申请 CBAM 注册？',
 what:'欧盟给出具证明的独立人士开放注册申请，以便在系统里处理境外已付碳价的证明。这与同日的下游扩围谈判是两件事。',
 scope:'基础条例第 9 条第 2 款所指独立人士。一般出口商没有因此统一在当天注册的义务。',
 published:'2025-12-10 通过，2025-12-22 刊登公报',effective:'2025-12-25（刊登后第三天）',
 applies:'第 1 条第 7、10 项自 2026-01-01 适用。独立人士应在获认可之日起两个月内提出申请，最早 2026-12-01。',
 sources:[['欧委会实施条例 (EU) 2025/2550 第 1、2 条','https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32025R2550']]
},
{
 id:'cn-law',region:'中国',status:'已修订',checked:'2026-12-24',title:'碳排放数据填错了，谁来负责？',
 what:'《碳排放权交易管理暂行条例》规定了数据管理、报告、核查、交易和清缴的要求。即使请人代编，重点排放单位仍要对自己的排放报告负责。',
 scope:'全国碳排放权交易市场的重点排放单位、有关技术服务机构和管理部门等。',
 published:'2024-01-25 公布，2026-08-08 修订',effective:'原条例 2024-05-01 施行，修订决定 2026-08-15 施行',applies:'2026-08-15 起按修订文本查看相关义务，年度节点另查通知。',
 sources:[['国务院令第 775 号 · 修订文本','https://www.mee.gov.cn/zcwj/gwywj/202610/t20261010_1175967.shtml'],['国务院修改决定','https://legalinfo.moj.gov.cn/zhfxfzzx/fzzxyw/202608/t20260814_538492.html']]
},
{
 id:'eu-base',region:'欧盟',status:'已生效',checked:'2026-12-24',title:'CBAM 已经管哪些商品？',
 what:'欧盟碳边境调节机制让特定进口商品承担与生产排放相关的碳成本。先看水泥、钢铁、铝、化肥、电力和氢这六类，再核对附件 I 的具体商品编码。',
 scope:'向欧盟进口清单内货物的进口商或相关间接海关代表。还要核对原产地、豁免及修订条款，不能只凭行业名称判断。',
 published:'2023-05-10 通过，2023-05-16 刊登公报',effective:'2023-05-17',
 applies:'2023-10-01 至 2025-12-31 为过渡期。2026-01-01 起进入正式阶段，申报和证书义务各有时间表。需结合 2025/2083 等修订阅读。',
 sources:[['欧盟条例 (EU) 2023/956 · 附件 I 及第 32、36 条','https://eur-lex.europa.eu/eli/reg/2023/956/oj/eng/pdf#page=19'],['2025 年修订','https://eur-lex.europa.eu/eli/reg/2025/2083/oj/eng/pdf#page=24']]
},
{
 id:'eu-check',region:'欧盟',status:'已生效',checked:'2026-12-24',title:'核查工厂排放的人，什么时候能注册？',
 what:'CBAM 简化修订条例增设第 10a 条，让获认可的核查机构在登记系统申请注册，以核查商品生产中的排放。',
 scope:'依第 18 条获认可的核查机构。核查排放与证明已付碳价是两项不同工作。',
 published:'2025-10-08 通过，2025-10-17 刊登公报',effective:'2025-10-20',
 applies:'核查机构在获认可之日起两个月内申请，最早 2026-09-01。具体义务另看各条款的时间安排。',
 sources:[['欧盟条例 (EU) 2025/2083 · 第 10a 条','https://eur-lex.europa.eu/eli/reg/2025/2083/oj/eng/pdf#page=24']]
},
{
 id:'cn-industry',region:'中国',status:'工作方案',checked:'2026-12-24',title:'为什么钢铁、水泥和铝厂也开始算碳？',
 what:'全国碳市场扩大覆盖行业。除了发电，生产钢材、水泥、铝的部分单位也要按规定报告排放、管理配额。买一袋水泥的居民无需开户。',
 scope:'钢铁、水泥、铝冶炼行业中符合条件的重点排放单位，具体以名录为准。',
 published:'2025-03-21 印发',effective:'通知未单列生效日',applies:'2024—2026 年度为启动实施阶段，2027 年度起进入深化完善阶段。',
 sources:[['生态环境部 · 三行业工作方案','https://www.mee.gov.cn/xxgk2018/xxgk/xxgk03/202503/t20250326_1104736.html'],['生态环境部 · 分期解读','https://www.mee.gov.cn/ywdt/zbft/202503/t20250326_1104767.shtml']]
},
{
 id:'cn-plan',region:'中国',status:'行动方案',checked:'2026-12-24',title:'从公交到楼房，碳达峰和生活有什么关系？',
 what:'国务院把达峰目标分成具体行动，包括推广绿色交通、提升建筑能效、推动垃圾分类和资源循环利用。家门口的公交电动化就是一个例子。',
 scope:'全国各地区、行业和相关部门。面向全社会倡导绿色生活，没有给每个家庭划定排放额度。',
 published:'2021-10-24 成文，2021-10-26 公开',effective:'通知未单列生效日',applies:'覆盖“十四五”和“十五五”时期，目标是 2030 年前实现碳达峰。',
 sources:[['国务院 · 2030 年前碳达峰行动方案','https://app.www.gov.cn/govdata/gov/202110/26/477466/article.html']]
}
]

