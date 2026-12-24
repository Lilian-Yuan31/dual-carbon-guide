const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const groups=['全部',...new Set(words.map(w=>w[0]))]
$('#coverage').textContent=words.length+' 个词条 · '+(groups.length-1)+' 个主题。支持中文、英文缩写和场景搜索。'
let group='全部',limit=9
function tabs(id,names,current,fn){
 $(id).replaceChildren(...names.map(n=>{
 const b=document.createElement('button')
 b.textContent=n
 b.classList.toggle('active',current===n)
 b.setAttribute('aria-pressed',current===n)
 b.onclick=()=>fn(n)
 return b
 }))
}
const paths=[
'M2 21 10 6l5 10 3-5 5 10H2M7 12l3 1 2-3M17 3h5v4h-5v-5',
'M4 9C7 1 18 1 21 9l1-5m-1 5-5-1M20 15C17 23 6 23 3 15l-1 5m1-5 5 1M9 13q0-4 6-4 0 6-6 5l-1 2',
'M6 12c-6-9 6-10 6-3s-3 8-6 3M9 18l2-1m-1 4 2-1M16 11c-3-7 7-7 6-1s-4 9-6 1M16 17l2 1m-3 2 2 1',
'M3 6q5-3 9 0 4-3 9 0v14q-5-3-9 0-4-3-9 0ZM12 6v14',
'M6 18a5 5 0 0 1 0-10 6 6 0 0 1 12 1 4.5 4.5 0 0 1 0 9ZM9 15v-4m4 4V9m4 6v-3',
'M5 3h14v18H5ZM8 7h8M8 12h1m3 0h1m3 0h.1M8 16h1m3 0h1m3 0h.1',
'M12 22V11m0 7Q1 18 3 9q9 0 9 9m0-5Q10 2 21 2q1 11-9 11',
'M3 20h18M6 16v-4m5 4V9m5 7V6M4 4l6 3 9-5',
'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 6v6l5 3']
function icon(i){
 let j=i<9?i:[3,6,1,5,7,8,0,2,7][groups.indexOf(words[i][0])-1]
 let [bg,fg]=[['#d7f4e4','#087553'],['#dff0ff','#2074ac'],['#fff0cb','#ad6506'],['#ede7ff','#6c56ac']][j%4]
 return `<span class="icon" style="--bg:${bg};--fg:${fg}"><svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[j]}"/></svg></span>`
}
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'')
function render(){
 tabs('#cats',groups,group,n=>{group=n;limit=9;render()})
 const query=clean($('#q').value)
 const list=(active?active.words.map(name=>words.find(w=>w[1]===name)):words).filter(w=>(group==='全部'||group===w[0])&&clean(w.join(' ')).includes(query))
 if(query){
  const rank=w=>clean(w[1])===query?0:clean(w[1]).includes(query)?1:clean(w[4]||'').includes(query)?2:3
  list.sort((a,b)=>rank(a)-rank(b))
 }
 $('#count').textContent='共 '+list.length+' 个词条'
 $('#cards').replaceChildren(...list.slice(0,limit).map(w=>{
 const b=document.createElement('button')
 b.className='card'
 b.innerHTML=`<div class="top">${icon(words.indexOf(w))}<i>↗</i></div><h3>${w[1]}</h3><p>${w[2]}</p><span class="tag">${w[0]}</span>`
 b.onclick=()=>{
 $('#detail').innerHTML=`${icon(words.indexOf(w))}<h3>${w[1]}</h3><small>${w[0]}　${w[4]||''}</small><p>${w[2]}</p><div class="sample"><b>举个例子</b><br>${w[3]}</div>`+(['国际规则','碳市场'].includes(w[0])?'<a href="#policy">查看政策解读 →</a>':'<a href="#lab">试试互动沙盘 →</a>')
 $('dialog').showModal()
 }
 return b
 }))
 $('#more').hidden=list.length<=limit
 if(!list.length){
 $('#cards').innerHTML='<div>没有匹配的词条。<button style="text-decoration:underline">清空搜索和分类</button></div>'
 $('#cards button').onclick=()=>choose(-1)
 }
}
function search(v){$('#q').value=v;group='全部';limit=9;render()}
$('#q').oninput=()=>{limit=9;render()}
$('#search').onsubmit=e=>{e.preventDefault();render();$('#dict h2').scrollIntoView()}
all('#hot button').forEach(b=>b.onclick=()=>{search(b.textContent);$('#dict h2').scrollIntoView()})
$('#close').onclick=()=>$('dialog').close()
$('#more').onclick=()=>{limit+=9;render()}
function laws(area,topic='全部专题'){
 region=area
 const entries=(active?active.laws.map(id=>policies.find(p=>p.id===id)):policies).filter(p=>(area==='全部'||area===p.region)&&(topic==='全部专题'||p.topics.split(' ').includes(topic)))
 tabs('#regions',['全部',...new Set(policies.map(p=>p.region))],area,n=>laws(n,topic))
 tabs('#subjects',['全部专题','绿电','绿证','CCER','CBAM','其他'],topic,n=>laws(area,n))
 $('#lawCount').textContent=area+' · '+topic+'　'+entries.length+' 条解读（全库 '+policies.length+' 条）'
 $('#laws').innerHTML=entries.map((p,i)=>`<details ${i?'':'open'}><summary><span class="tag ${p.status==='立法中'?'pending':''}">${p.region} · ${p.status}</span>${p.title}</summary>
 <p><b>是什么　</b>${p.what}</p><p><b>影响谁　</b>${p.scope}</p><p><b>何时适用　</b>${p.applies}</p>${p.note?'<p class="sample">'+p.note+'</p>':''}
 <p>发布　${p.published}<br>生效　${p.effective}<br>原文核对　${p.checked}<br>人工核查　${p.manual||"待复核"}</p>${p.sources.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('')}</details>`).join('')
 if(!entries.length){$('#laws').innerHTML='<p>当前组合没有匹配的政策。<button>清除角色和专题筛选 →</button></p>';$('#laws button').onclick=()=>choose(-1,area)}
}
const presets={'客厅空调':[1,6,5,20],'书房照明':[0.04,5,3,0],'洗衣机':[0.5,1,1,100]}
const ranges=all('#house input[type=range]')
let device
function preset(n){
 device=n
 all('#examples button').forEach(b=>{b.classList.toggle('active',b.textContent===n);b.setAttribute('aria-pressed',b.textContent===n)})
 ranges.forEach((r,i)=>r.value=presets[n][i+1])
 calculate()
}
function calculate(){
 const [a,b,s]=ranges.map(r=>+r.value),power=presets[device][0]
 const old=a*30*power,now=b*30*power,d=old-now,cost=now*(.8-.004*s)
 const fmt=n=>+n.toFixed(3)
 const delta=(n,u)=>Math.abs(n)<1e-7?u+'不变':(n>0?'少':'多')+fmt(Math.abs(n))+u
 all('#house output').forEach((o,i)=>o.textContent=ranges[i].value+(i===2?'%':' 小时'))
 $('#device').textContent=device+' · 假设平均功率 '+power*1000+' 瓦'
 $('#result').innerHTML=`<small>30 天对比　/　示意数据</small><h3>${delta(old*.8-cost,'元')}，${d?delta(d*.5,' 千克 CO₂'):'排放不变'}</h3>
 <p>${d===0?'用电量相同，换时段只改变电价。':d>0?'使用时间缩短，用电和对应排放一起减少。':'使用时间变长，即使电价更低，用电和排放也会增加。'}</p>`+
 [old,now].map((x,i)=>`${i?'调整后':'原来'}　${fmt(x)} 度 · ${fmt(x*.5)} 千克 CO₂ · ${fmt(i?cost:x*.8)} 元<div><i style="width:${100*x/Math.max(old,now)}%"></i></div>`).join('')+'<small>条形长度表示用电量，按较大值为满格。</small>'
 $('#math').textContent='调整后用电量＝'+power+' 千瓦 × '+b+' 小时/天 × 30 天＝'+fmt(now)+' 度，其中低价时段占 '+s+'%。'
}
ranges.forEach(r=>r.oninput=calculate)
all('#examples button').forEach(b=>b.onclick=()=>preset(b.textContent))
$('#reset').onclick=()=>preset(device)
function route(){
 $('dialog').close()
 const name=['#dict','#lab','#policy','#start'].includes(location.hash)?location.hash:'#home'
 all('section').forEach(x=>x.hidden='#'+x.id!==name)
 all('nav a').forEach(x=>{x.classList.toggle('active',x.hash===name);x.setAttribute('aria-current',x.hash===name?'page':'false')})
 window.scrollTo(0,0)
 if(target){$(target)?.scrollIntoView();target=null}
}
window.onhashchange=route

