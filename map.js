const el=id=>document.getElementById(id)
// A relationship map for the fictional records. Positions are percentages.
const glyphs={
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 folder:'M2 6Q2 4 4 4h6l2 3h8q2 0 2 2v10H2z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l5 3',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
 file:'M5 2h9l5 5v15H5z M14 2v6h5',
 server:'M2 3h20v7H2z M2 14h20v7H2z M5 6.5h1m3 0h1M5 17.5h1m3 0h1',
 pc:'M4 4h16v13H4zM4 17l-2 3h20l-2-3',
 ticket:'M3 4h18v16H3z M7 9h10M7 14h7',
 pin:'M8 3h8l-1 7 4 5H5l4-5zM12 15v7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'
}
function icon(name,size=22){
 return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`
}
let zoom=1
el('search').innerHTML=icon('search')
el('help').innerHTML=icon('book')
el('printArt').innerHTML='<path d="M4 11Q19 -6 36 11M2 24C2 1 38 1 38 24l-2 8M4 33Q7 28 7 22C7 5 34 5 33 23Q33 32 29 38M8 37Q12 29 12 22C12 12 28 12 28 22Q28 34 23 41M13 40Q17 32 17 22Q20 16 23 22Q23 32 18 42"/>'
function navigation(){
 el('tabs').innerHTML=['Workspace','Evidence','Timeline','Findings','Field guide'].map((name,i)=>`<button title="${name}" aria-label="${name}" class="${tab===[3,0,1,2,4][i]?'on':''}" onclick="${i===4?'guide.showModal()':'change('+[3,0,1,2][i]+')'}">${icon(['grid','folder','clock','shield','book'][i])}<span>${name}</span></button>`).join('')
 el('phase').textContent=state.graded?'Reviewed · '+total()+'/'+lab.questions.length*2:'In progress'
}
function openSearch(){el('query').value='';results();el('finder').showModal();el('query').focus()}
function results(){
 const term=el('query').value.trim().toLowerCase()
 el('matches').innerHTML=lab.records.map((r,i)=>('E'+(i+1)+' '+r.join(' ')).toLowerCase().includes(term)?`<button onclick="finder.close();change(0,${i})">E${i+1} · ${r[0]}<br><small>${utc(i)}</small></button>`:'').join('')||'<p>No matching records.</p>'
}
const layouts=[
 {center:'North.mov',points:[[17,28,'ticket','Ticket'],[46,16,'server','Audit'],[17,73,'pc','BAY-03'],[81,22,'folder','/Final'],[49,84,'server','Audit'],[82,72,'folder','/Review']]},
 {center:'Cue sheet',points:[[82,73,'file','Receipt'],[17,27,'file','Master'],[17,74,'server','Transfer'],[50,16,'ticket','Ticket'],[82,26,'pc','Export']]}
]
function scaleMap(step){
 zoom=step?Math.max(1,Math.min(2,zoom+step)):1
 const map=el('graph'),view=map.parentElement
 map.style.width=map.style.height=zoom*100+'%'
 view.scrollLeft=(map.clientWidth-view.clientWidth)/2
 view.scrollTop=(map.clientHeight-view.clientHeight)/2
}
function inspect(i){
 const v=el('view'),x=v.scrollLeft,y=v.scrollTop
 change(3,i);el('view').scrollTo(x,y)
 if(innerWidth<=940)el('inspector').scrollIntoView({block:'nearest'})
}
function workspace(){
 const {center,points}=layouts[cases.indexOf(lab)]
 const [name,time,log,file]=lab.records[index]
 const lines=points.map(([x,y],i)=>`<path d="M50 50 C${x} 50 50 ${y} ${x} ${y}" fill="none" stroke="${index===i?'#42ffff':'#00c6f7'}" stroke-width="${index===i?3:1.5}" vector-effect="non-scaling-stroke"/>`).join('')
 const nodes=points.map(([x,y,g,n],i)=>`<button aria-label="E${i+1} ${lab.records[i][0]}" class="node ${index===i?'active':''}" style="left:${x}%;top:${y}%" onclick="inspect(${i})">${icon(g,31)}${n}<small>E${i+1}${state.pins.includes(i)?' ◆':''}</small></button>`).join('')
 const recent=lab.records.map((_,i)=>i).sort((a,b)=>Date.parse(lab.records[b][1])-Date.parse(lab.records[a][1]))
 const events=recent.map(i=>Date.parse(lab.records[i][1]))
 const ticks=events.map(t=>{const x=8+384*(t-events.at(-1))/(events[0]-events.at(-1));return 'L'+(x-6)+' 30 L'+x+' 4 L'+(x+6)+' 30'}).reverse().join(' ')
 return `<div class=work><div class=board><div class=plot>
 <div class=zoom><button aria-label="Zoom in" onclick="scaleMap(.25)">+</button><button aria-label="Zoom out" onclick="scaleMap(-.25)">−</button><button aria-label="Reset zoom" onclick="scaleMap(0)">◎</button></div>
 <div class=viewport id=view><div class=map id=graph style="width:${zoom*100}%;height:${zoom*100}%">
 <svg class=wires viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
 ${nodes}<button class="node hub" style="top:50%;left:50%" onclick="el('mission').showModal()">${icon('file',34)}${center}<small>Brief</small></button>
 </div></div></div>
 <div class=strip>Case activity <svg height="34" viewBox="0 0 400 34" preserveAspectRatio="none"><path d="M0 30 ${ticks} L400 30" stroke="#04edff" fill="#00ceff44" vector-effect="non-scaling-stroke"/></svg>${events.length} events</div></div>
 <aside class=inspect id=inspector><div class=heading>${icon(points[index][2],26)}<h2>${name}</h2><small>E${index+1}</small></div>
 <pre>${log}${file?'\n\n'+file:''}</pre>
 <div class=meta>Recorded <b>${time.replace('T',' ').replace('Z',' UTC')}</b></div>
 <div class=meta>Reference time <b>${utc(index)}</b></div>
 ${file?'<button onclick="digest(this)">Calculate SHA-256</button><pre hidden></pre>':''}
 <button class=primary onclick="toggle(state.pins,index);inspect(index)">${icon('pin')}${state.pins.includes(index)?'Unpin record':'Pin to timeline'}</button>
 <hr><details><summary>Case notes</summary><textarea rows=3 id=note placeholder="What did you observe?" oninput="state.notes=this.value;save()"></textarea></details>
 <button onclick="change(0)">Open evidence locker</button></aside></div>
 <article class=activity><div class=heading>${icon('clock')}<h2>Case history</h2><small>UTC · Latest first</small></div>
 ${recent.map(i=>`<button onclick="inspect(${i});el('inspector').scrollIntoView({block:'nearest'})"><time>${utc(i).slice(5,16)}</time>${icon(points[i][2],18)} E${i+1} · ${lab.records[i][0]}<small>${state.pins.includes(i)?'Pinned':state.seen.includes(i)?'Reviewed':'Inspect'}</small></button>`).join('')}</article>
 <dialog id=mission><h2>${lab.title}</h2><p>${lab.brief}</p><p>Each line links a record to the case. Select a record to read it and decide how it fits.</p><button class=primary onclick="el('mission').close()">Investigate</button></dialog>`
}
