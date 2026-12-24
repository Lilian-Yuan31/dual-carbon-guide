const modes=['角色场景','分时电碳因子','区域 × 时段','绿电与 CBAM','账本互斥自检']
const areas=['华北','西南','西北'], periods=['08:00','12:00','20:00']
const factors=[[.68,.49,.76],[.22,.16,.32],[.55,.25,.64]]
const field=(name,value)=>'<label>'+name+'<input type="number" required min="0" max="1000000" step="any" value="'+value+'"></label>'
const pick=items=>'<select>'+items.map(x=>'<option>'+x+'</option>').join('')+'</select>'
const format=x=>x.toLocaleString('zh-CN',{maximumFractionDigits:3})
const bar=x=>'<div><i style="width:'+x+'%"></i></div>'
const examples=[
 null,
 ['一天中，哪一小时用电排放更少？',
 '<label>用电时刻<input type="range" min="0" max="23" value="10"></label><div class="tabs"><button>上午 10:00</button><button>晚上 20:00</button></div>',
 '假设只有可再生能源和煤电，运行排放因子分别取 0 和 0.9 kg CO₂/度，按供电占比加权。正午光伏出力较高，实际供电结构随天气、调度变化。'],
 ['同一时刻，不同区域的电碳因子',
 '<label>区域'+pick(areas)+'</label><label>时段'+pick(periods)+'</label>',
 '表中每格为假设的平均排放因子（kg CO₂/度），独立于分时示例。用电量乘对应因子得到估算排放。地区名仅用于演示，未计跨区输电和季节变化。'],
 ['绿电减碳与 CBAM 成本对比',
 '<label>商品示例'+pick(['钢铁','铝'])+'</label>'+field('货物净重（吨）',5000)+field('原直接排放强度（t CO₂e/吨）',1.8)+field('新直接排放强度（t CO₂e/吨）',1.2)+field('假设价格（欧元/t CO₂e）',75)+field('改用绿电的电量（度）',10000),
 '购电情景假定同量电力运行因子由 0.5 降至 0 kg CO₂e/度，不计生命周期。成本仅为净重 × 直接排放强度 × 假设价格。强度变化假设源自工艺改进。按附件 II 所列钢铝商品只计直接排放，换电或买绿证不会自动减少本例证书需求。未模拟前体、免费配额调整、境外实付碳价、核查及实际证书价格。结果不能用于申报或确定应缴额。',['eu-report','eu-base','eu-carbon','eu-adjust','eu-price']],
 ['同一批电量的权益可以怎样使用？',
 ['绿证（GEC）已转售他人','项目方拟为对应电量申请 CCER','出口方拟凭这批绿证抵减 CBAM','原持有人拟在范围二主张绿电消费'].map(t=>'<label><input type="checkbox"> '+t+'</label>').join(''),
 '仅排查同一电量、期间与权益的重复主张风险。先核对主体、项目方法学、证书编号、交易及核销记录，再按申报制度判断。不同项目或期间须分开核对。提示不构成合规结论。',['cn-freeze','cn-link','cn-gec','cn-ccer','eu-base']]
]
$('#tools').className='tabs'
function showTool(i){
 tabs('#tools',modes,modes[i],n=>showTool(modes.indexOf(n)))
 $('#scenes').hidden=!!i
 const box=$('#classic')
 box.hidden=!i
 if(!i)return
 const [title,controls,note,refs=[]]=examples[i]
 const links=refs.map(id=>policies.find(p=>p.id===id).sources[0]).map(([name,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+' ↗</a>').join('')
 box.innerHTML='<h2>'+title+'</h2><p>教学示意 · 所有参数和因子均为假设值，非实时数据，不用于正式核算。</p><div class="split"><article>'+controls+'<button class="again">重置本例 ↺</button></article><article class="result" aria-live="polite"></article></div><details open><summary>假设、限制与依据</summary><p>'+note+'</p>'+links+'</details>'
 const inputs=all('#classic input'), selects=all('#classic select')
 const update=()=>{
 const result=$('#classic .result')
 const [a,b,c,d,e]=inputs.map(x=>+x.value)
 const [r,t]=selects.map(x=>x.selectedIndex)
 if(i===1){
 const green=[29,30,31,32,30,28,26,30,38,50,62,70,76,72,65,54,42,32,24,19,16,20,24,26][a]
 result.innerHTML=String(a).padStart(2,'0')+':00 · 每度电<h3>'+(.009*(100-green)).toFixed(3)+' kg CO₂</h3>绿电 '+green+'%'+bar(green)+'煤电 '+(100-green)+'%'+bar(100-green)+(green>=50?'绿电占比较高，每度电排放较低。':'煤电占比过半，每度电排放较高。')
 }
 if(i===2){
 const f=factors[r][t]
 result.innerHTML=areas[r]+' · '+periods[t]+'<h3>'+f.toFixed(2)+' kg CO₂/度</h3>'+bar(f*100)+'<table><tr><th>区域</th>'+periods.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+factors.map((row,j)=>'<tr><th>'+areas[j]+'</th>'+row.map((v,k)=>'<td class="'+(j===r&&k===t?'on':'')+'">'+v.toFixed(2)+'</td>').join('')+'</tr>').join('')+'</table><p>用电 100 度对应 '+format(100*f)+' kg CO₂。色条满格为 1 kg CO₂/度。</p>'
 }
 if(i===3){
 if(inputs.some(x=>!x.validity.valid)){result.textContent='各项请输入 0 至 1000000 的数值。';return}
 result.innerHTML='购电排放减少（单独比较）<h3>'+format(e*.0005)+' t CO₂e</h3>工艺变化 · 直接排放减少<h3>'+format(a*(b-c))+' t CO₂e</h3>CBAM 教学成本（欧元）<h3>€'+format(a*b*d)+' → €'+format(a*c*d)+'</h3>原方案减新方案　€'+format(a*(b-c)*d)+'<p>负值表示增加。购电减排不计入成本差。</p><p>先核对附件 I 编码与原产地。四类货物按进口商全年合计，初始门槛 50 吨，不能只看本批。授权申报人首次年度申报及交证截止日为 2027-09-30（对应 2026 年）。</p>'
 }
 if(i===4){
 const [sold,ccer,cbam,scope]=inputs.map(x=>x.checked), notes=[]
 if(sold)notes.push('已转售绿证，先查环境属性归属。')
 if(ccer)notes.push('申请 CCER 须先核对项目资格与方法学。按绿证管理细则第 30 条，相关发电项目完成审定和登记后冻结计入期内相关绿证，减排量核查和登记后核销所涉月份绿证。用于抵销时按规定注销。')
 if(sold&&ccer)notes.push('重复获益风险。2024 年衔接通知限定特定深远海风电和光热项目，对应交易绿证的电量不得申请 CCER。原定两年期已满，不能据此判断当前资格。已售凭证请另核交易记录和登记平台处理结果。')
 if(scope)notes.push(sold?'重复声明风险。原持有人不能再以已售凭证证明自身绿电消费。':'核对范围二所用标准是否接受该凭证及时间、地域匹配，不能默认零排放。')
 if(ccer&&scope)notes.push('CCER 登记不证明绿电消费，两项声明须分别举证。')
 if(cbam)notes.push((sold?'凭证已转售。':'')+'绿证和 CCER 均不能直接当作 CBAM 证书或已付碳价证明。按商品编码核对排放边界与申报材料。')
 result.innerHTML=notes.length?'<b>需核对的事项</b>'+notes.map(x=>'<p>'+x+'</p>').join(''):'勾选一个或多个用途，查看风险提示。'
 }
 }
 inputs.forEach(x=>x.oninput=update)
 selects.forEach(x=>x.onchange=()=>{
 if(i===3){inputs[1].value=x.selectedIndex?11.2:1.8;inputs[2].value=x.selectedIndex?4.5:1.2}
 update()
 })
 all('#classic .tabs button').forEach((b,j)=>b.onclick=()=>{inputs[0].value=j?20:10;update()})
 $('#classic .again').onclick=()=>showTool(i)
 update()
}
showTool(0)
