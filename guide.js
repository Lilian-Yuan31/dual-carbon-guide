let active=null,region='全部',target=null
const to=(page,anchor=null)=>{
 target=anchor
 if(location.hash==='#'+page)route()
 else location.hash=page
}
$('#roles').innerHTML=roles.map((r,i)=>`<button data-role="${i}">${icon([3,0,4,2,6,7,5][i])}<strong>${r.name}</strong><small>${r.tag}</small></button>`).join('')
all('#roles button').forEach((b,i)=>b.onclick=()=>choose(i))
all('.picker').forEach((box,i)=>{
 box.innerHTML='<label>浏览角色　<select><option value="-1">全部角色</option>'+roles.map((r,j)=>'<option value="'+j+'">'+r.name+'</option>').join('')+'</select></label><small>'+['可与主题、关键词同时筛选','角色仅作阅读推荐，适用范围以原文为准','切换角色即可切换场景，参数均为示意值'][i]+'</small>'
 box.querySelector('select').onchange=e=>choose(+e.target.value)
})
function choose(i,area='全部'){
 if(window.showTool)showTool(0)
 active=roles[i]||null
 all('.picker select').forEach(s=>s.value=i)
 all('#roles button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#clearRole').textContent=active?'取消角色筛选 ×':'浏览完整词典 →'
 const path=active||{name:'探索指南',steps:['先看双碳目标','浏览完整词典','试试互动沙盘'],links:['start','dict','lab']}
 $('#path').innerHTML='<strong>'+path.name+' · 三步走</strong>'+path.steps.map((s,j)=>`<button><b>0${j+1}</b>${s}　→</button>`).join('')
 all('#path button').forEach((b,j)=>b.onclick=()=>go(path.links[j]))
 $('#faq').innerHTML=[...new Set([active,...roles])].filter(Boolean).map(r=>`<details ${active===r?'open':''}><summary><span class="tag">${r.name}</span>${r.faq[0]}</summary><p>${r.faq[1]}</p></details>`).join('')
 search('');laws(area);experiment(Math.max(i,0))
}
function go(key){
 if(key==='dict')search('')
 if(key==='policy')laws('全部')
 if(key==='faq')$('#faq details').open=true
 if(key==='compare'||key==='faq')to('start',key==='compare'?'#compare':'#questions')
 else to(key)
}
$('#rights').innerHTML=comparison.map(([title,unit,note])=>`<article><b>${title}</b><br><small>${unit}</small><p>${note}</p></article>`).join('')
$('#clearRole').onclick=()=>{const browse=!active;choose(-1);if(browse)to('dict')}
$('#services').innerHTML=services.map(([name,desc],i)=>`<button>${icon([5,1,6,7][i])}<strong>${name} ↗</strong><span>${desc}</span></button>`).join('')
all('#services button').forEach((b,i)=>b.onclick=()=>{
 if(i===0){choose(-1);group='排放核算';render();to('dict')}
 if(i===1)go('compare')
 if(i===2){choose(4);to('lab')}
 if(i===3){
 $('#detail').innerHTML='<h3>出海合规与碳金融</h3><p>选择你关心的问题，进入对应的政策路径。</p><button>外贸出口 · CBAM 与电池法规 →</button><button>财税与金融 · 绿色项目目录 →</button>'
 all('#detail button').forEach((b,j)=>b.onclick=()=>{$('dialog').close();choose(j?5:3);to('policy')})
 $('dialog').showModal()
 }
})
function lookup(v){
 choose(-1);search(v);to('dict')
}
$('#lookup').onsubmit=e=>{e.preventDefault();lookup($('#lookup input').value)}
all('#quick button').forEach(b=>b.onclick=()=>lookup(b.textContent))
$('#start a[href="#dict"]').onclick=e=>{e.preventDefault();lookup('生命周期评价')}
function experiment(i){
 const m=models[i]
 tabs('#experiments',roles.map(r=>r.scene),roles[i].scene,n=>choose(roles.findIndex(r=>r.scene===n)))
 $('#house').hidden=!!m
 $('#model').hidden=!m
 if(!m)return
 $('#model').innerHTML=`<h2>${m.title}</h2><div class="split"><article><b>${roles[i].name} · 参数</b>${m.inputs.map(([title,u,min,max,step,val])=>`<label>${title}<output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`).join('')}<button id="restore">重置本例 ↺</button></article><article class="result" aria-live="polite"></article></div><details open><summary>怎么算的？查看假设和限制</summary><p>${m.rule}</p><small>教学示例 v2 · 2026-12-24。全部参数为独立设计的虚构数据，仅在本机计算，不用于正式核算、政策判断或投资决策。</small></details>`
 const sliders=all('#model input')
 function update(){
 const values=sliders.map(x=>+x.value)
 all('#model output').forEach((o,j)=>o.textContent=m.inputs[j][6]?.[values[j]]??values[j]+' '+m.inputs[j][1])
 const [a,b,u,note]=m.pair(...values)
 const d=num(b-a)
 const headline=m.names?(d===0?'省电费刚好覆盖利息':d>0?'付息后剩余 '+d+' '+u:'还差 '+Math.abs(d)+' '+u):d===0?'两种方案相同':(d<0?'减少 ':'增加 ')+Math.abs(d)+' '+u
 $('#model .result').innerHTML='<small>情景对比 · 示意数据</small><h3>'+headline+'</h3><p>'+note+'</p>'+[a,b].map((x,j)=>`${(m.names||['原方案','调整后'])[j]}　${num(x)} ${u}<div><i style="width:${100*x/(Math.max(a,b)||1)}%"></i></div>`).join('')
 }
 sliders.forEach(x=>x.oninput=update)
 $('#restore').onclick=()=>{sliders.forEach(x=>x.value=x.defaultValue);update()}
 update()
}
preset('客厅空调')
choose(-1)
route()
