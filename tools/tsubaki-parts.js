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
 const panel=document.createElement('details');panel.id='parts';panel.className='t3-details';
 panel.innerHTML=`<style>
 #parts .pr{display:grid;grid-template-columns:24px 99px minmax(0,1fr) 44px;align-items:center;gap:5px;padding:5px 0;border-bottom:1px solid #8883}
 #parts .pr input{width:18px;height:18px;accent-color:var(--gold)}
 #parts .pr select{min-width:0;width:100%;font-size:14px;padding:7px 3px}
 #parts .pr button{padding:7px 2px;font-size:13px}
 #parts .pr button[aria-pressed=true]{background:#b7924622;border-color:#b79246}
 #parts .pr button:disabled{opacity:.5}
 #parts .actions{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
 #parts p{line-height:1.6;font-size:13px}
 #parts .notice{font-size:13px;overflow-wrap:anywhere}
 </style><summary>部品・テンプレート</summary>
 <p>基本4項目は画風・人物・外見・光。🔓で固定を切り替え。保存で今の欄に名前を付け、一覧から選ぶとその欄だけ差し替えます。</p>
 <div class="actions"><button class="btn small" id="part-base">基本4項目を固定</button><button class="btn small" id="part-clear">全解除</button></div>
 <div id="part-rows"></div><p>左端にチェックした欄を、保存済みの別候補から選び直します。人物別の内容は登録順で対応します。固定は現在のフォームに適用されます。</p>
 <div class="actions"><button class="btn gold" id="part-shuffle">選択欄だけ再生成</button><button class="btn small" id="part-delete">テンプレ削除</button></div><div class="notice" role="status"></div>`;
 $('#t3-request-label').before(panel);
 const rows={},list=()=>store.get(K.parts,[]),note=s=>panel.querySelector('.notice').textContent=s;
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
 function refresh(){
  const all=list();
  for(const k of keys){
   const r=rows[k],arr=all.filter(x=>x.key===k);
   r.select.replaceChildren(new Option(arr.length?'選択（'+arr.length+'）':'未保存',''),...arr.map(x=>new Option(x.name,x.id)))
  }
 }
 function update(){
  const locks=keys.filter(locked);
  panel.querySelector('summary').textContent='部品・テンプレート　固定 '+locks.length+'/9';
  for(const k of keys){
   let on=locked(k),r=rows[k];
   r.lock.textContent=(on?'🔒 ':'🔓 ')+defs[k][0];r.lock.setAttribute('aria-pressed',String(on));
   if(on)r.check.checked=false;
   r.check.disabled=r.select.disabled=on;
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
  UX.checkpoint();state.t3=t;syncT3UI();render();note('反映済み　'+chosen.map(x=>defs[x.key][0]+'「'+x.name+'」').join('、'))
 }
 for(const k of keys){
  const name=defs[k][0],row=document.createElement('div');row.className='pr';row.dataset.part=k;
  row.innerHTML='<input type="checkbox" aria-label="'+name+'を再生成"><button class="btn small"></button><select aria-label="'+name+'テンプレート"></select><button class="btn small" aria-label="'+name+'を保存">保存</button>';
  const [check,lock,select,save]=row.children;rows[k]={check,lock,select};
  lock.onclick=()=>setLocks(keys.filter(x=>x===k?!locked(x):locked(x)));
  save.onclick=()=>{
   const title=prompt(name+'テンプレートの名前')?.trim();if(!title)return;
   const all=list(),a=all.find(x=>x.key===k&&x.name===title);
   if(a&&!confirm('「'+title+'」を上書きしますか？'))return;
   if(a)a.data=read(k);else all.push({key:k,name:title,id:crypto.randomUUID(),data:read(k)});
   try{if(store.set(K.parts,validate(all))){refresh();note(name+'「'+title+'」を保存しました')}else note('保存できませんでした')}catch(e){note(e.message)}
  };
  select.onchange=()=>{const a=list().find(x=>x.id===select.value&&x.key===k);select.value='';if(a)apply([a])};
  $('#part-rows').append(row)
 }
 $('#part-base').onclick=()=>setLocks(['style','character','appearance','light']);
 $('#part-clear').onclick=()=>setLocks([]);
 $('#part-shuffle').onclick=()=>{
  const chosen=[],all=list();
  for(const k of keys.filter(k=>rows[k].check.checked&&!locked(k))){
   const opts=all.filter(x=>x.key===k&&!same(x.data,read(k))&&(!x.data.people.length||k==='character'||x.data.people.length===state.t3.people.length));
   if(!opts.length)return note(defs[k][0]+'に別候補がありません。保存を追加してください。変更はありません。');
   chosen.push(opts[Math.floor(Math.random()*opts.length)])
  }
  if(chosen.length)apply(chosen);else note('左端のチェックで再生成する欄を選んでください')
 };
 $('#part-delete').onclick=()=>{
  const all=list();if(!all.length)return note('保存済みテンプレートがありません');
  const s=prompt('削除する番号を入力\n'+all.map((x,i)=>(i+1)+'　'+defs[x.key][0]+'／'+x.name).join('\n'));
  const a=all[Number(s)-1];if(a&&confirm('「'+a.name+'」を削除しますか？')&&store.set(K.parts,all.filter(x=>x!==a))){refresh();note('削除しました')}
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
 panel.ontoggle=()=>{if(panel.open)refresh()};
 refresh();update();return {locked,validate,update}
})();
