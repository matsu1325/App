const T3Parts=(()=>{
 const defs={
 style:['画風',['style','styleDetail','styleLora','qualityBlocks'],[]],
 character:['人物',['charas'],['id','name','tag','position','promptAlias']],
 appearance:['外見',['appearance','characterLora'],['appearance','appearancePolicy']],
 outfit:['衣装',['outfit'],['outfit']],pose:['ポーズ',['pose'],['pose']],
 expression:['表情',['expression'],['expression']],scene:['背景',['scene'],[]],
 light:['光',['light'],[]],camera:['カメラ',['camera','layout'],[]]};
 const keys=Object.keys(defs),copy=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const locked=k=>(state.t3.locks||'').split(',').includes(k);
 const panel=document.createElement('div');panel.id='parts';
 panel.innerHTML=`<style>
 #parts{margin:14px 0 20px}
 #parts .ptop,.pbar,#partDialog .ptop{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 #parts .ptop b,#partDialog .ptop b{margin-right:auto}
 #parts .pgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
 #parts button,.pbar button,#partDialog button{font:inherit;font-size:13px;min-height:40px;cursor:pointer;border:1px solid var(--line,#645560);background:transparent;color:inherit;border-radius:10px;padding:6px 9px}
 #parts .pgrid button{padding:9px;text-align:left;min-width:0;background:#a790b00d}
 #parts .pgrid strong,#parts .pgrid small,#partDialog small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #parts .pgrid small{margin-top:5px;font-size:12px;opacity:.76}
 #parts .pgrid [data-on=true],.pbar [aria-pressed=true]{border-color:#b9914f;background:#b9914f16}
 #parts .pgrid [data-active=true]{outline:2px solid #df667e}
 #parts .hint,#partDialog .hint{font-size:13px;line-height:1.6;margin:6px 0}
 #parts .go,#partDialog .go{background:#ad364f;color:white;border-color:transparent}
 .pbar{margin:7px 0 16px;gap:4px}
 .pbar button[hidden]{display:none}
 .pbar button{flex:1;min-height:44px;padding:5px 3px;white-space:nowrap}
 .pbar button:disabled,#partDialog button:disabled{opacity:.42;cursor:default}
 .pbar [data-save]{color:var(--gold)}
 #partDialog{width:min(94vw,460px);max-height:82dvh;overflow:auto;margin:auto;background:var(--card,#221e27);color:inherit;border:1px solid var(--line,#625766);border-radius:16px;padding:18px}
 #partDialog::backdrop{background:#0b0712bb}
 #partDialog .item{border-top:1px solid #8884;padding:12px 0;overflow-wrap:anywhere}
 #partDialog .sample{white-space:pre-wrap;overflow:auto;max-height:24vh;overflow-wrap:anywhere;font-size:14px;padding:10px;margin:8px 0;background:#998ca518;border-radius:9px}
 #partDialog input[type=text]{width:100%;margin:8px 0;font-size:16px}
 #partDialog label.choice{display:flex;align-items:center;gap:12px;min-height:44px}
 #partDialog input[type=checkbox]{width:19px;height:19px}
 #partDialog [role=status]{font-size:13px;color:var(--gold)}
 </style>
 <div class="ptop"><b>パーツを編集</b><span id="lock-count"></span></div>
 <p class="hint">編集したいパーツをタップ。入力欄の下で固定・保存できます。</p>
 <div class="pgrid"></div>
 <div class="ptop"><button id="part-base">基本の4つを固定</button><button id="part-clear">全解除</button><button class="go" id="part-shuffle">まとめて変更</button></div>
 <p class="hint">基本の4つは画風・人物・外見・光です。</p>`;
 $('#t3-request-label').before(panel);
 const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='btn small';shortcut.textContent='パーツ一覧 ↓';
 $('#ux-make').parentElement.after(shortcut);shortcut.style.marginTop='10px';
 shortcut.onclick=()=>{if(state.mode!=='t3')switchMode('t3');panel.scrollIntoView({block:'center'})};
 const charLabel=document.createElement('div');charLabel.className='lbl';charLabel.textContent='人物・キャラクター';$('#t3-add-character').parentElement.before(charLabel);
 const dialog=document.createElement('dialog');dialog.id='partDialog';document.body.append(dialog);
 const rows={},list=()=>store.get(K.parts,[]),note=s=>{if(dialog.open)dialog.querySelector('[role=status]').textContent=s;else toast(s)};
 function read(k,t=state.t3){
  const [,fields,sub]=defs[k],pick=(o,fs)=>Object.fromEntries(fs.map(f=>[f,o[f]??'']));
  const people=sub.length?t.people.map(p=>pick(p,sub)):[];
  return copy({values:pick(t,fields),people:k==='character'||people.some(p=>Object.values(p).some(Boolean))?people:[]})
 }
 function put(t,k,data){
  const [,fields,sub]=defs[k],{values,people}=copy(data);
  for(const f of fields)t[f]=values[f];
  if(k==='character'){
   if(t.people.length!==people.length&&keys.some(x=>x!=='character'&&defs[x][2].length&&read(x,t).people.length))throw Error('人物数が異なります。人物別の指定を保護するため変更できません');
   t.people=people.map((p,i)=>({...t.people[i],...p}));
  }else if(sub.length){
   if(people.length&&people.length!==t.people.length)throw Error('人物数が違います');
   t.people.forEach((p,i)=>sub.forEach(f=>p[f]=people[i]?.[f]||''))
  }
 }
 function validate(items){
  if(!Array.isArray(items)||items.length>1000)throw Error('テンプレート件数が不正です');
  for(const a of items){
   if(!a||!keys.includes(a.key)||typeof a.name!=='string'||typeof a.id!=='string'||!Array.isArray(a.data?.people))throw Error('テンプレートが不正です');
   const t=freshT3(),[,fs,sub]=defs[a.key],v=a.data.values;
   if(!v||fs.some(f=>typeof v[f]!==typeof t[f]||Array.isArray(v[f])!==Array.isArray(t[f]))||
    a.data.people.some(p=>!p||Object.keys(p).some(f=>!sub.includes(f))||sub.some(f=>typeof p[f]!=='string'||p[f].length>4000)))throw Error('テンプレート形式が不正です');
   if(v.charas?.some(x=>typeof x!=='string'))throw Error('人物タグが不正です');
   T3V6.validate(v);
  }
  return items
 }
 let saved=list();
 function refresh(){saved=list();update()}
 const sample=data=>{
  const text=v=>typeof v==='string'?v:Array.isArray(v)?v.map(x=>x.text||x).join('、'):v===true?'LoRA':'';
  const lines=Object.values(data.values).map(text).filter(Boolean);
  data.people.forEach((p,i)=>{const parts=[...new Set(Object.entries(p).filter(([k])=>k!=='id').map(([,v])=>text(v)).filter(Boolean))];if(parts.length)lines.push('人物'+(i+1)+'　'+parts.join(' / '))});
  return lines.join('\n')
 };
 function update(){
  const locks=keys.filter(locked);
  $('#lock-count').textContent='固定 '+locks.length+' / 9';
  for(const k of keys){
   const on=locked(k),r=rows[k],count=saved.filter(a=>a.key===k).length;
   r.lock.textContent=on?'🔒 解除':'固定する';r.lock.setAttribute('aria-pressed',String(on));
   r.jump.dataset.on=on;r.jump.firstChild.textContent=(on?'🔒 ':'')+defs[k][0];
   r.jump.lastChild.textContent=sample(read(k)).replace(/\n/g,' · ')||(on?'空欄で固定':'＋ 入力');
   r.load.textContent='呼び出す '+count;r.load.hidden=!count;r.roll.hidden=on||count<2;
   r.save.disabled=!sample(read(k));r.save.textContent='保存';
   for(const f of defs[k][1]){const el=$('#t3-'+f);if(el)el.disabled=on}
   for(const f of defs[k][2])document.querySelectorAll('[data-person-field="'+f+'"]').forEach(el=>el.disabled=on)
  }
  document.querySelectorAll('[data-t3-quality]').forEach(el=>el.disabled=locked('style'));
  document.querySelectorAll('[data-person-remove],#t3-add-character,#t3-library,#t3-charaChips .x').forEach(el=>el.disabled=locked('character'));
  document.querySelectorAll('[data-person-move]').forEach(el=>el.disabled=locked('appearance'));
 }
 function setLocks(arr){
  UX.checkpoint();state.t3.locks=arr.join(',');held=null;render();note('固定設定を更新しました')
 }
 function apply(chosen){
  if(state.manualEdit)return note('自動版に切り替えてから実行してください。手動版は残ります。');
  const t=copy(state.t3);
  try{
   for(const a of chosen){
    if(locked(a.key))throw Error('固定中です');
    put(t,a.key,a.data)
   }
   for(const k of keys)if(locked(k)&&!same(read(k),read(k,t)))throw Error('固定欄に影響するため中止しました');
  }catch(e){return note(e.message)}
  UX.checkpoint();state.t3=t;syncT3UI();render();if(dialog.open)dialog.close();note('反映済み　'+chosen.map(x=>defs[x.key][0]+'「'+x.name+'」').join('、'))
 } function button(parent,label,fn,cls=''){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b
 }
 function tag(parent,kind,text,cls=''){
  const e=document.createElement(kind);e.textContent=text;e.className=cls;parent.append(e);return e
 }
 function open(title){
  dialog.replaceChildren();const top=tag(dialog,'div','','ptop');tag(top,'b',title);button(top,'閉じる',()=>dialog.close());
  const body=tag(dialog,'div','');tag(dialog,'div','').setAttribute('role','status');
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return body
 }
 function jump(k){
  const anchor=rows[k].anchor;
  for(const e of panel.querySelectorAll('[data-active]'))delete e.dataset.active;
  rows[k].jump.dataset.active=true;
  let a=anchor;while(a){if(a.tagName==='DETAILS')a.open=true;a=a.parentElement}
  requestAnimationFrame(()=>{anchor.scrollIntoView({block:'center'});anchor.animate?.([{outline:'2px solid #df667e'},{outline:'2px solid transparent'}],{duration:1300})})
 }
 function savePart(k){
  const data=read(k),name=defs[k][0],body=open(name+'を保存');
  const value=sample(data);
  if(!value){tag(body,'p','まだ入力がありません。先に'+name+'を入力してください。','hint');button(body,'入力欄へ',()=>{dialog.close();jump(k)},'go');return}
  tag(body,'div',value,'sample');
  const label=tag(body,'label','テンプレート名'),input=document.createElement('input');
  input.type='text';input.placeholder='例：'+({outfit:'白シャツとデニム',pose:'肩越しに振り返る',style:'漫画の扉絵'}[k]||name+' 01');input.maxLength=80;label.append(input);
  const b=button(body,'保存する',()=>{
   const title=input.value.trim();if(!title){note('名前を入力してください');input.focus();return}
   const all=list(),old=all.find(a=>a.key===k&&a.name===title);
   if(old&&!confirm('「'+title+'」を上書きしますか？'))return;
   if(old)old.data=data;else all.push({id:crypto.randomUUID(),key:k,name:title,data});
   try{if(!store.set(K.parts,validate(all)))return note('保存できませんでした');dialog.close();refresh();toast(name+'「'+title+'」を保存しました')}catch(e){note(e.message)}
  },'go');
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();b.click()}};
  input.focus()
 }
 function loadPart(k){
  const name=defs[k][0],body=open(name+'のテンプレート'),arr=list().filter(a=>a.key===k);
  if(!arr.length){tag(body,'p','保存済みの'+name+'はありません。入力した内容を保存すると、ここから呼び出せます。','hint');button(body,'今の'+name+'を保存',()=>savePart(k),'go');return}
  if(locked(k))tag(body,'p','固定中です。解除すると差し替えられます。','hint');
  for(const a of arr.reverse()){
   const item=tag(body,'div','','item');tag(item,'strong',a.name);tag(item,'div',sample(a.data)||'空欄','sample');
   const bar=tag(item,'div','','ptop');
   button(bar,'この内容を使う',()=>apply([a]),'go').disabled=locked(k);
   button(bar,'削除',()=>{if(confirm('「'+a.name+'」を削除しますか？')&&store.set(K.parts,list().filter(x=>x.id!==a.id))){refresh();loadPart(k)}})
  }
 }
 function choices(k){return list().filter(a=>a.key===k&&!same(a.data,read(k))&&(!a.data.people.length||k==='character'||a.data.people.length===state.t3.people.length))}
 function roll(ks){
  const chosen=[];
  for(const k of ks){
   const opts=choices(k);if(!opts.length)return note(defs[k][0]+'の別候補を保存してください');
   chosen.push(opts[Math.floor(Math.random()*opts.length)])
  }
  if(!chosen.length)return note('変更したいパーツを選んでください');
  apply(chosen)
 }
 for(const k of keys){
  const name=defs[k][0],jumpBtn=button(panel.querySelector('.pgrid'),'',()=>jump(k));
  jumpBtn.dataset.part=k;tag(jumpBtn,'strong','');tag(jumpBtn,'small','');
  const anchor=k==='character'?$('#t3-add-character'):$('#t3-'+k);
  const end=k==='character'?$('#ux-people'):k==='style'?$('#t3-styleDetail'):k==='camera'?$('#t3-layout'):anchor;
  const bar=document.createElement('div');bar.className='pbar';bar.dataset.for=k;
  end.after(bar);
  const lock=button(bar,'',()=>setLocks(keys.filter(x=>x===k?!locked(x):locked(x))));
  const save=button(bar,'保存',()=>savePart(k));save.dataset.save='';
  const load=button(bar,'',()=>loadPart(k));
  const random=button(bar,'別候補',()=>{if(choices(k).length)roll([k]);else loadPart(k)});
  button(bar,'一覧へ',()=>panel.scrollIntoView({block:'center'}));
  rows[k]={jump:jumpBtn,anchor,lock,save,load,roll:random}
 }
 $('#part-base').onclick=()=>setLocks(keys.filter(k=>locked(k)||['style','character','appearance','light'].includes(k)));
 $('#part-clear').onclick=()=>setLocks([]);
 $('#part-shuffle').onclick=()=>{
  const body=open('まとめて変更'),checks=[];
  tag(body,'p','選んだパーツだけ、保存済みの別候補にランダムで差し替えます。','hint');
  keys.forEach(k=>{
   const n=choices(k).length,label=tag(body,'label','','choice'),input=document.createElement('input');
   input.type='checkbox';input.disabled=locked(k)||!n;label.append(input);
   tag(label,'span',defs[k][0]+'　'+(locked(k)?'🔒 固定中':n?n+' 候補':'別候補なし'));
   checks.push([k,input])
  });
  if(checks.some(([,el])=>!el.disabled))button(body,'選んだパーツを変更',()=>roll(checks.filter(([,el])=>el.checked).map(([k])=>k)),'go');
  else{tag(body,'p','例：衣装に「私服」と「スーツ」を保存すると、ここで衣装を選べます。','hint');button(body,'衣装の入力欄へ',()=>{dialog.close();jump('outfit')},'go')}
 };
 let held=null;
 function guard(){
  const t=state.t3;
  if(held?.target!==t){held={target:t,data:copy(t)};return false}
  let changed=false;
  for(const k of keys.filter(locked)){
   const before=read(k,held.data);
   if(!same(before,read(k))){
    if(defs[k][2].length&&t.people.length!==held.data.people.length){t.people=copy(held.data.people);t.charas=copy(held.data.charas)}
    if(k==='character'){t.charas=copy(held.data.charas);t.people=copy(held.data.people)}
    else put(t,k,before);
    changed=true
   }
  }
  if(keys.some(locked))held.data=copy(t);
  if(changed)toast('固定した部品は変更していません');
  return changed
 }
 const sync=syncT3UI,paint=render;
 syncT3UI=function(){guard();sync();update()};
 render=function(){if(guard())sync();paint();update()};
 window.addEventListener('storage',e=>{if(e.key===K.parts)refresh()});
 refresh();update();return {locked,validate,update}
})();
