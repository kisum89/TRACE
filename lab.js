let lab,state,key,tab,index
el('choose').innerHTML=cases.map((c,i)=>'<option value="'+i+'">Case 0'+(i+1)+'</option>').join('')
function start(i,clear=false){
 lab=cases[i]; key='trace.v1.'+i; index=0;tab=3
 el('choose').value=i
 state={seen:[],pins:[],notes:'',answers:[],refs:lab.questions.map(()=>[]),graded:false}
 try{if(!clear)state=JSON.parse(localStorage.getItem(key))||state}catch{}
 el('title').textContent=lab.title
 zoom=1
 draw()
}
function resetCase(){el('resetBox').close();start(+el('choose').value,true)}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{el('status').textContent='Storage unavailable · Export notes before leaving'}
}
function toggle(list,id){
 if(list.includes(id))list.splice(list.indexOf(id),1)
 else list.push(id)
}
function change(t,i=index){tab=t;index=i;draw()}
function pin(){toggle(state.pins,index);draw()}
function utc(i){return new Date(lab.records[i][1]).toISOString().slice(0,16).replace('T',' ')+' UTC'}
function ordered(){return [...state.pins].sort((a,b)=>Date.parse(lab.records[a][1])-Date.parse(lab.records[b][1]))}
function evidence(){
 const [name,time,log,file]=lab.records[index]
 return `<div class=grid><aside><small>Evidence locker</small><div class=list>${lab.records.map(([n],i)=>`<button class="${i===index?'on':''}" onclick="change(0,${i})"><small>E${i+1}　${state.pins.includes(i)?'◆':state.seen.includes(i)?'✓':''}</small><br>${n}</button>`).join('')}</div></aside>
 <article><div class=row><small>E${index+1}　/　${time.replace('T',' ').replace('Z',' UTC')}</small></div><h2>${name}</h2>
 <pre>${log}${file?'\n\n'+file:''}</pre>
 ${file?'<button onclick="digest(this)">Calculate SHA-256</button><pre hidden></pre>':''}
 <div class=row style="margin-top:18px"><button class=primary onclick="pin()">${state.pins.includes(index)?'◆ Unpin record':'+ Pin to timeline'}</button>
 <button onclick="${index+1<lab.records.length?'change(0,'+(index+1)+')':'change(1)'}">${index+1<lab.records.length?'Next record':'Review timeline'}</button></div>
 <hr><label for=note>Case notes</label><textarea rows=3 id=note placeholder="What did you observe? What remains uncertain?" oninput="state.notes=this.value;save()"></textarea></article></div>`
}
async function digest(button){
 const bytes=new TextEncoder().encode(lab.records[index][3])
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 const output=button.nextElementSibling
 output.hidden=false
 output.textContent=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
function timeline(){
 return '<article><h2>Timeline · UTC</h2><p>Records you pin appear here in chronological order.</p>'+ordered().map(i=>`<hr><small>${utc(i)}</small><h3>E${i+1} · ${lab.records[i][0]}</h3><pre>${lab.records[i][2]}</pre><button onclick="change(0,${i})">Inspect record</button>`).join('')+'<hr><div class=row><button onclick="change(0)">Evidence</button><button class=primary onclick="change(2)">Findings</button></div></article>'
}
function score(i){
 const q=lab.questions[i],refs=state.refs[i]
 return [state.answers[i]===q[2],refs.length===q[3].length&&q[3].every(id=>refs.includes(id))]
}
function total(){return lab.questions.flatMap((_,i)=>score(i)).filter(Boolean).length}
function answer(i,j){state.answers[i]=j;state.checked=state.graded=false;draw()}
function cite(i,id){toggle(state.refs[i],id);state.checked=state.graded=false;draw()}
function outstanding(i){
 const count=lab.questions[i][3].length-state.refs[i].length
 const tasks=[]
 if(state.answers[i]==null)tasks.push('choose an answer')
 if(count)tasks.push((count>0?'select ':'remove ')+Math.abs(count)+' evidence '+(Math.abs(count)===1?'box':'boxes'))
 return tasks.join(' and ')
}
function grade(){
 state.checked=true
 state.graded=lab.questions.every((_,i)=>!outstanding(i))
 draw()
 el('result').focus()
 el('result').scrollIntoView({block:'start'})
}
function findings(){
 const checked=state.checked||state.graded
 const points=total()+' / '+lab.questions.length*2
 const tasks=lab.questions.map((_,i)=>outstanding(i)?'<button onclick="el(\'finding'+i+'\').scrollIntoView()">Finding '+(i+1)+' · '+outstanding(i)+'</button>':'').join('')
 return `<article id=result tabindex="-1" aria-live="polite"><h2>${checked?(state.graded?'Score · ':'Partial score · ')+points:'Submit your findings'}</h2>
 ${checked&&tasks?'<p>Finish these steps and check again.</p><div class=row>'+tasks+'</div>':''}
 <p>Each answer earns up to one point. Its supporting evidence earns another. Check the E boxes under each question to cite records. Timeline pins are separate.</p></article>`+
 lab.questions.map(([prompt,options,correct,ids,hint,why],i)=>{
 const [a,b]=score(i)
 return `<article id="finding${i}"><small>Finding 0${i+1}</small><h3>${prompt}</h3>
 ${options.map((option,j)=>`<button aria-pressed="${state.answers[i]===j}" class="answer ${state.answers[i]===j?'picked':''}" onclick="answer(${i},${j})">${'ABC'[j]}　${option}</button>`).join('')}
 <small>Evidence · ${state.refs[i].length} of ${ids.length} selected</small><br>
 ${lab.records.map((r,j)=>`<label><input type=checkbox ${state.refs[i].includes(j+1)?'checked':''} onchange="cite(${i},${j+1})">E${j+1}</label>`).join('')}
 ${checked?`<div class="tip ${a&&b?'good':'bad'}"><b>Answer ${a?'✓':'✗'}　Evidence ${b?'✓':'✗'}</b><p>${outstanding(i)?'Please '+outstanding(i)+'.':why}</p></div>`:''}
 ${!checked||outstanding(i)?`<details><summary>Give me a hint</summary>${hint}</details>`:''}</article>`
 }).join('')+`<p role=status>${checked?(state.graded?'Score · ':'Partial score · ')+points:''}</p><div class=row><button class=primary onclick="grade()">Check findings</button><button onclick="report()">Export report ↓</button>${state.graded&&lab===cases[0]?'<button onclick="start(1);window.scrollTo(0,0)">Case 02</button>':''}</div>`
}
function report(){
 const lines=[lab.title,state.graded?'Score '+total()+'/'+lab.questions.length*2:state.checked?'Partial score '+total()+'/'+lab.questions.length*2:'Draft','Notes',state.notes,'Timeline',...ordered().map(i=>utc(i)+' E'+(i+1)+' '+lab.records[i][2]),...lab.questions.map((q,i)=>q[0]+'\n'+(q[1][state.answers[i]]||'Unanswered')+'\nReferences '+state.refs[i].map(n=>'E'+n).join(', ')+(state.graded?'\nFeedback: '+q[5]:''))]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\n\n')],{type:'text/plain'}))
 a.download=key+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function draw(){
 if((tab===0||tab===3)&&!state.seen.includes(index))state.seen.push(index)
 el('progress').textContent=state.seen.length+' / '+lab.records.length+' reviewed　·　'+state.pins.length+' pinned'
 navigation()
 el('desk').innerHTML=[evidence,timeline,findings,workspace][tab]()
 if(el('note'))el('note').value=state.notes
 save()
}
start(0)
