/* Camera-space projection, centimetres. Limb angles measured from vertical. */
(()=>{
 const launch=document.createElement('button');
 launch.type='button';launch.className='btn';launch.textContent='◇ 撮影スタジオ';
 document.querySelector('.ux-toolbar').prepend(launch);
 const d=document.createElement('dialog');d.id='tsStudio';document.body.append(d);
 d.innerHTML=`<style>
 #tsStudio{margin:auto;width:min(1060px,98vw);max-width:98vw;height:min(850px,96dvh);max-height:96dvh;border:0;padding:0;border-radius:16px;background:#17232b;color:#eef6f6;color-scheme:dark;font:14px/1.5 system-ui}
 #tsStudio::backdrop{background:#07121bcc}
 #tsStudio[open]{display:grid;grid-template-rows:auto 1fr auto}
 #tsStudio header,#tsStudio footer,#tsStudio .strip{position:static;display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:10px;background:#20303a}
 #tsStudio strong{margin-right:auto}
 #tsStudio :is(button,select){font:inherit;color:inherit;background:#314550;border:1px solid #48606a;border-radius:8px;padding:7px;max-width:100%;width:auto;cursor:pointer}
 #tsStudio button:hover,#tsStudio .go{background:#8fe1cb;color:#102b29}
 #tsStudio main{padding:0;margin:0;display:grid;grid-template-columns:1fr 330px;min-height:0;max-width:none}
 #tsStudio aside{display:block;overflow:auto;padding:12px;min-height:0;background:#192831}
 #tsStudio section{margin:0;display:grid;place-items:center;overflow:hidden;min-height:0;min-width:0;background:#101b22}
 #tsStudio canvas{touch-action:none;cursor:grab}
 #tsStudio label{display:grid;grid-template-columns:76px 1fr 48px;align-items:center;gap:6px;margin:6px 0;font:inherit}
 #tsStudio input{accent-color:#86dbc3;width:100%;padding:0;min-width:0;height:25px}
 #tsStudio summary{font-weight:bold;color:#9ee6d5;padding:8px 0;cursor:pointer}
 #tsStudio details{border-bottom:1px solid #394951;padding:5px 0}
 #tsStudio output{display:block;white-space:pre-line;overflow-wrap:anywhere;color:#bcd2db;margin:12px 0}
 #tsStudio small{color:#bcd2db}
 @media(max-width:720px){#tsStudio main{grid-template-columns:100%;grid-template-rows:48% 52%}#tsStudio header,#tsStudio footer{padding:5px}#tsStudio{font-size:13px}}
 #tsStudio #gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:7px 0}
 #tsStudio #gallery button{padding:4px;font-size:12px}
 #tsStudio #gallery canvas{width:100%;display:block;pointer-events:none;margin-bottom:4px}
 #tsStudio #gallery [aria-pressed=true]{border-color:#8fe1cb;color:#8fe1cb;background:#173c39}
 #tsStudio button:disabled{opacity:.45}
 </style>
 <header><strong>◇ 撮影スタジオ</strong><button id="save">保存</button><button id="load">読込</button><button id="close" aria-label="閉じる">✕</button></header>
 <main><section><canvas></canvas></section><aside>
 <div class="strip"><select id="who" aria-label="人物"></select><button id="plus">＋人物</button><button id="minus">削除</button></div>
 <small>背景をドラッグで回転。緑の手首・足首をドラッグして姿勢を調整（IK）。</small>
 <details open><summary>ポーズと体格</summary><select id="category" aria-label="分類"></select> <select id="preset" aria-label="ポーズ一覧"></select>
 <div id="gallery"></div><button id="flip">左右反転</button> <button id="revert">変更前に戻す</button>
 <div id="body"></div></details>
 <details open><summary>関節の角度（FK）</summary><select id="joint"><option>右腕</option><option>左腕</option><option>右脚</option><option>左脚</option></select>
 <select id="hand"><option>自然な手</option><option>開く</option><option>握る</option><option>指差し</option></select><div id="angles"></div></details>
 <details open><summary>カメラ</summary><select id="ratio"><option>2:3</option><option>1:1</option><option>3:2</option><option>9:16</option><option>16:9</option></select> <button id="reset">正面に戻す</button><div id="lens"></div></details>
 <output></output><small id="warning"></small></aside></main>
 <footer><strong id="status"></strong><button id="png">PNG</button><button id="apply" class="go">英文を追記</button></footer>`;
 const q=s=>d.querySelector(s),c=q('canvas'),rad=Math.PI/180;
 const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>add(a,mul(b,-1));
 function rot(a,i,j,t){let b=a.slice(),u=Math.cos(t*rad),v=Math.sin(t*rad);b[i]=a[i]*u-a[j]*v;b[j]=a[i]*v+a[j]*u;return b}
 const yaw=(a,t)=>rot(a,2,0,t);
 const camera=()=>({az:0,el:0,mm:50,dist:310,target:85,roll:0,ratio:'2:3'});
 const neutral=()=>[[8,0,8,0],[8,0,8,0],[3,0,4,0],[3,0,4,0]];
 const figure=(id,name,x)=>({id,name,x,z:0,height:170,width:100,turn:0,neck:0,lean:0,preset:0,arms:neutral(),hands:[0,0]});
 let people=[],cam=camera(),index=0,j=0,handles=[],drag,prior='',result;
 const getCamera=()=>cam,getPeople=()=>people;
 const current=()=>people[index],msg=t=>q('#status').textContent=t;
 function controls(id,obj,list){
  q(id).replaceChildren();
  for(const [key,title,min,max] of list){
   const row=document.createElement('label');
   row.innerHTML=title+'<input type="range" min="'+min+'" max="'+max+'"><span></span>';
   let input=row.querySelector('input');input.value=obj[key];row.lastChild.textContent=obj[key];
   input.oninput=()=>{obj[key]=+input.value;row.lastChild.textContent=input.value;draw()};
   q(id).append(row);
  }
 }
 function sync(){
  let p=current();q('#who').replaceChildren(...people.map((a,i)=>new Option(a.name,i)));q('#who').selectedIndex=index;
  q('#preset').selectedIndex=p.preset;q('#joint').selectedIndex=j;q('#hand').hidden=j>1;q('#hand').selectedIndex=p.hands[j]||0;q('#ratio').value=cam.ratio;
  controls('#body',p,[['x','左右 cm',-220,220],['z','前後 cm',-150,150],['height','身長 cm',125,210],['width','幅 %',70,140],['turn','体の向き',-180,180],['neck','首の回旋',-85,85],['lean','前傾',-40,70]]);
  controls('#angles',p.arms[j],[[0,'横開き',-90,180],[1,'前後',-180,180],[2,j<2?'肘':'膝',0,155],[3,'ひねり',-180,180]]);
  controls('#lens',cam,[['mm','焦点 mm',14,200],['dist','距離 cm',150,1500],['target','注視高',0,200],['az','方位',-180,180],['el','仰俯角',-85,85],['roll','傾き',-90,90]]);
  q('#revert').disabled=!history.has(p);tiles();draw()
 }
 function draw(clean=false,thumb=null){
  const c=thumb?.canvas||q('section canvas'),ctx=c.getContext('2d');
  const cam=thumb?{...camera(),ratio:'1:1',az:thumb.p.preset===16?-34:26,el:7,dist:335,target:catalog[thumb.p.preset].group==='座り'?64:98}:getCamera();
  const people=thumb?[thumb.p]:getPeople();
  const [w,h]=cam.ratio.split(':').map(Number),box=c.parentElement;
  const unit=Math.min(box.clientWidth/w,box.clientHeight/h);
  if(!thumb){c.style.width=w*unit+'px';c.style.height=h*unit+'px'}
  const k=(thumb?200:clean?1800:1100)/Math.max(w,h);c.width=w*k;c.height=h*k;
  const W=c.width,H=c.height,F=cam.mm*Math.max(W,H)/36;
  function project(v){
   const [x,y,z]=rot(rot(yaw(sub(v,[0,cam.target,0]),-cam.az),1,2,-cam.el),0,1,-cam.roll);
   const scale=F/Math.max(1,cam.dist-z);
   return [W/2+x*scale,H/2-y*scale,scale,cam.dist-z]
  }
  ctx.fillStyle='#293945';ctx.fillRect(0,0,W,H);ctx.lineCap='round';
  let parts=[],poses=[],warnings=new Set(),centers=[];if(!thumb)handles=[];
  function stroke(a,b,r,color){ctx.strokeStyle=color;ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));ctx.stroke()}
  if(!clean)for(let n=1;n<3;n++){stroke([W*n/3,0],[W*n/3,H],1,'#52616c');stroke([0,H*n/3],[W,H*n/3],1,'#52616c')}
  people.forEach((p,i)=>{
   let s=p.height/170,b=p.width/100,desc=[],bones=[];
   function limb([a,t,e,r],n){
    const sign=n%2?1:-1,len=n<2?31:42;
    const orient=v=>rot(rot(v,0,1,a*sign),2,1,t);
    let u=orient([0,-len,0]),v=orient(yaw(rot([0,-len,0],1,2,n<2?-e:e),r));
    return [u,v]
   }
   let legs=p.arms.map(limb),hip=7-Math.min(...legs.slice(2).map(([a,v])=>Math.min(a[1],a[1]+v[1])));
   const origin=[p.x,hip*s,p.z],world=v=>add(origin,yaw(mul(v,s),p.turn)),upper=v=>rot(v,1,2,p.lean);
   const color=['#9edbce','#f1b48e','#a9bff9','#dbafe6'][i%4];
   function bone(a,v,r,col=color){
    const A=project(world(a)),B=project(world(v));
    if(Math.min(A[3],B[3])<5){warnings.add('カメラが近すぎます');return}
    if([A,B].some(t=>t[0]<0||t[0]>W||t[1]<0||t[1]>H))warnings.add('画面外の部位あり');
    parts.push({A,B,r:r*s*(A[2]+B[2]),col,z:(A[3]+B[3])/2});
   }
   centers.push(world(upper([0,30,0])));
   bone([-9*b,0,0],[9*b,0,0],10*b);bone([0,5,0],upper([0,39,0]),13*b);bone(upper([-13*b,42,0]),upper([13*b,42,0]),9*b);
   bone(upper([0,45,0]),upper([0,57,0]),5);bone(upper([0,60,0]),upper([0,65,0]),10);
   bone(upper(yaw([0,61,8],p.neck)),upper(yaw([0,61,12],p.neck)),2.5,'#fff0cd');
   if(p.neck)desc.push('head turned '+(p.neck>0?'left':'right'));
   if(Math.abs(p.lean)>10)desc.push('leaning '+(p.lean>0?'forward':'back'));
   legs.forEach(([u,v],n)=>{
    let arm=n<2,side=n%2?'left':'right',a=arm?upper([(n%2?19:-19)*b,42,0]):[(n%2?9:-9)*b,0,0],m=add(a,u),end=add(m,v);
    bone(a,m,arm?5*b:7*b);bone(m,end,arm?4*b:5*b);bone(m,m,arm?5:6,'#658795');
    if(arm){
     const hand=p.hands[n],tip=add(end,mul(v,.26));bone(end,tip,hand===2?5:3.6);
     if(hand===1||hand===3)for(let f=hand===1?-2:0;f<=(hand===1?2:0);f++)bone(tip,add(tip,add(mul(v,.2),[f*2,0,0])),.85);
     desc.push(side+' arm '+(end[1]>a[1]+10?'raised':end[1]<a[1]-38?'lowered':end[2]>25?'reaching forward':'held out')+(p.arms[n][2]>35?', elbow bent':'')+['',', palm open',', fist clenched',', index finger pointing'][hand])
    }else{bone(end,add(end,[0,-2,13]),5);if(p.arms[n][2]>30)desc.push(side+' knee bent')}
    const at=project(world(end));
    if(!thumb&&i===index)handles.push({at,n,a,p,world,end,limb});
   });
   let angle=((cam.az-p.turn+540)%360)-180;
   let view=Math.abs(angle)<25?'front':Math.abs(angle)>155?'back':(angle>0?'left':'right')+(Math.abs(angle)<65?' front three-quarter':Math.abs(angle)>115?' rear three-quarter':' side');
   const template=catalog[p.preset];
   const exact=template&&[false,true].some(f=>p.lean===template.lean&&p.neck===(f?-1:1)*template.neck&&p.arms.every((a,i)=>a.every((v,k)=>v===template.arms[f?i^1:i][k]*(f&&k===3?-1:1)))&&p.hands.every((h,i)=>h===template.hands[f?1-i:i]));
   const pos=project(centers[i])[0]/W;
   poses.push((exact?template.en:catalog[p.preset]?.group==='座り'&&hip<60?'Seated':hip<60?'Crouching': 'Standing')+', viewed from the '+view+', '+desc.join(', ')+(people.length>1?(pos<.42?', on the left':pos>.58?', on the right':', in the center')+' of the frame':'')+'.')
  });
  centers.forEach((v,i)=>centers.slice(i+1).forEach(t=>{if(Math.hypot(...sub(t,v))<32)warnings.add('胴体が重なる可能性あり')}));
  parts.sort((a,b)=>b.z-a.z).forEach(({A,B,r,col})=>{stroke(A,B,r+3,'#162632');stroke(A,B,r,col);stroke(A,B,r*.62,'#ffffff22')});
  if(!clean)for(const {at} of handles){let size=Math.max(24,15*W/Math.max(1,w*unit));stroke(at,at,size,'#164942');stroke(at,at,size*.68,'#49ffbd')}
  if(thumb)return;
  let lens=cam.mm+'mm lens, '+(cam.el>12?'high angle':cam.el< -12?'low angle':'eye-level view')+(cam.roll?', camera tilted '+cam.roll+' degrees':'')+', '+cam.ratio+' aspect ratio.';
  result={poses,lens};q('output').textContent=poses.map((v,i)=>people[i].name+' — '+v).join('\n')+'\n'+lens;q('#warning').textContent=[...warnings].join(' / ');
  return project
 }
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,Math.round(v)));
 const point=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 c.onpointerdown=e=>{
  if(drag)return;
  const xy=point(e),dist=h=>Math.hypot(...sub(xy,h.at));
  const handle=handles.sort((a,b)=>dist(a)-dist(b))[0];
  drag={id:e.pointerId,xy,az:cam.az,el:cam.el};
  if(handle&&dist(handle)<20*c.width/c.clientWidth){drag.h=handle;j=handle.n}
  c.setPointerCapture(e.pointerId)
 };
 c.onlostpointercapture=()=>drag=null;
 c.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const xy=point(e);
  if(!drag.h){
   cam.az=clamp(drag.az+(xy[0]-drag.xy[0])*180/c.width,-180,180);
   cam.el=clamp(drag.el+(xy[1]-drag.xy[1])*120/c.height,-85,85)
  }else{
   const {p,n,a,world,limb}=drag.h,angles=p.arms[n],project=draw();
   // Minimize projected endpoint error while preserving both bone lengths.
   function cost(){const [u,v]=limb(angles,n);return Math.hypot(...sub(xy,project(world(add(a,add(u,v))))))}
   for(let step of [24,12,6,3,1])for(let pass=0;pass<3;pass++)for(let k of [0,1,2,3]){
    let best=angles[k],err=cost(),base=best;
    for(let sign of [-1,1]){angles[k]=clamp(base+step*sign,[-90,-180,0,-180][k],[180,180,155,180][k]);let v=cost();if(v<err){err=v;best=angles[k]}}
    angles[k]=best
   }
  }
  sync()
 };
 // Keep indices 0–4 compatible with poseStudio.v1.
 const arm=[8,0,8],leg=[3,0,4],sit=[0,90,90],lap=[5,22,65],up=[165,0,0],wide=[24,0,0],low=[6,72,135];
 const catalog=[];
 function pose(group,name,en,a=arm,b=a,l=leg,r=l,lean=0,neck=0,hands=[0,0]){
  catalog.push({group,name,en,arms:[a,b,l,r].map(v=>[...v,v[3]??0].slice(0,4)),lean,neck,hands});
 }
 pose('立ち','直立','Standing upright',arm);
 pose('仕草','手を振る','Waving', [110,0,65,-90],arm,leg,leg,0,0,[1,0]);
 pose('座り','椅子に座る','Seated',lap,lap,sit);
 pose('仕草','ばんざい','Raising both arms',up);
 pose('動き','歩く','Walking',[8,25,10],[8,-25,10],[0,-20,12],[0,25,10]);
 pose('立ち','足を開く','Standing with feet apart',[16,0,5],[16,0,5],wide);
 pose('立ち','横を向く','Standing and looking sideways',arm,arm,leg,leg,0,68);
 pose('立ち','片脚重心','Standing with weight on one leg',arm,arm,leg,[10,16,32],0,-18);
 pose('立ち','お辞儀','Bowing',[9,0,0],[9,0,0],leg,leg,43);
 pose('立ち','背伸び','Stretching overhead',[176,0,2],[176,0,2],leg,leg,-10);
 pose('座り','前かがみ','Seated leaning forward',[8,6,65],[8,6,65],sit,sit,28);
 pose('座り','もたれる','Sitting back',[12,10,60],[12,10,60],[0,90,65],[0,90,65],-22);
 pose('座り','脚を伸ばす','Sitting on the floor with legs extended',[16,-15,0],[16,-15,0],[4,90,0],[4,90,0],-14);
 pose('座り','片膝を立てる','Sitting with one knee raised',[8,65,33],lap,[0,145,110],[0,90,0],-5);
 pose('座り','横を見る','Seated looking sideways',lap,lap,sit,sit,0,-65);
 pose('仕草','両腕を広げる','Spreading both arms',[90,0,0]);
 pose('仕草','前を指す','Pointing forward',[0,88,0],arm,leg,leg,0,0,[3,0]);
 pose('仕草','横を指す','Pointing sideways',[90,0,0],arm,leg,leg,0,-72,[3,0]);
 pose('仕草','ガッツポーズ','Celebrating with clenched fists',[65,0,95,-90],[65,0,95,90],wide,wide,0,0,[2,2]);
 pose('仕草','差し出す','Offering both hands',[6,12,78],[6,12,78],leg,leg,9,0,[1,1]);
 pose('動き','走る','Running',[8,36,86],[8,-58,62],[0,-25,50],[0,65,68],22);
 pose('動き','しゃがむ','Squatting',[10,78,8],[10,78,8],low,low,30);
 pose('動き','構える','In a boxing stance',[8,35,109],[8,48,82],[4,22,44],[4,8,38],12,0,[2,2]);
 pose('動き','前蹴り','Kicking forward',[36,-15,15],[38,22,35],[0,85,6],leg,-12);
 const picker=q('#preset'),gallery=q('#gallery'),group=q('#category'),history=new WeakMap();
 picker.replaceChildren(...catalog.map((v,i)=>new Option(v.name,i)));
 group.replaceChildren(...Array.from(new Set(catalog.map(v=>v.group)),v=>new Option(v,v)));
 function snapshot(p){return structuredClone({arms:p.arms,hands:p.hands,lean:p.lean,neck:p.neck,preset:p.preset})}
 function applyPose(i){
  const p=current(),v=catalog[i];history.set(p,snapshot(p));
  Object.assign(p,snapshot(v),{preset:i});sync()
 }
 function tiles(){
  const selected=catalog[current().preset];
  if(selected)group.value=selected.group;
  showGroup()
 }
 function showGroup(){
  for(const b of gallery.children){
   const i=+b.value;b.hidden=catalog[i].group!==group.value;
   b.setAttribute('aria-pressed',i===current().preset?'true':'false');
   if(!b.hidden&&!b.firstChild.dataset.ready){
    const p=figure(null,'',0);Object.assign(p,snapshot(catalog[i]),{preset:i});
    draw(true,{p,canvas:b.firstChild});b.firstChild.dataset.ready='1'
   }
  }
 }
 catalog.forEach((v,i)=>{
  const b=document.createElement('button');b.value=i;b.type='button';
  b.append(document.createElement('canvas'),v.name);b.onclick=()=>applyPose(i);gallery.append(b)
 });
 group.onchange=showGroup;picker.onchange=()=>applyPose(picker.selectedIndex);
 q('#flip').onclick=()=>{
  const p=current();history.set(p,snapshot(p));p.neck*=-1;p.hands.reverse();
  p.arms=[1,0,3,2].map(i=>{const [a,b,c,r]=p.arms[i];return [a,b,c,-r]});sync()
 };
 q('#revert').onclick=()=>{let p=current(),v=history.get(p);if(v){history.delete(p);Object.assign(p,v);sync()}};
 q('#joint').onchange=e=>{j=e.target.selectedIndex;sync()};
 q('#who').onchange=e=>{index=e.target.selectedIndex;sync()};
 q('#hand').onchange=e=>{current().hands[j]=e.target.selectedIndex;draw()};
 q('#ratio').onchange=e=>{cam.ratio=e.target.value;draw()};
 q('#reset').onclick=()=>{cam=camera();sync()};
 q('#plus').onclick=()=>{
  if(people.length>=8)return msg('最大8人です');
  people.push(figure(null,'モデル '+(people.length+1),0));index=people.length-1;
  people.forEach((p,i)=>p.x=(i-index/2)*60);cam.dist=Math.max(cam.dist,people.length*155);sync()
 };
 q('#minus').onclick=()=>{if(people.length>1){people.splice(index,1);index=0;sync()}};
 q('#close').onclick=()=>d.close();
 q('#png').onclick=()=>{draw(true);let a=document.createElement('a');a.download='pose.png';a.href=c.toDataURL();a.click();draw()};
 const key='poseStudio.v1';
 q('#save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify({people,cam}));msg('この端末に保存しました')}catch{msg('保存できません')}};
 q('#load').onclick=()=>{try{
  let data=JSON.parse(localStorage.getItem(key));if(!data)return msg('保存データなし');
  if(!Array.isArray(data.people)||!data.people.length||data.people.length>8||!data.people.every(p=>p.arms.length===4&&p.arms.every(a=>a.length===4&&a.every(Number.isFinite))&&Array.isArray(p.hands))||!Array.from(q('#ratio').options).some(o=>o.value===data.cam.ratio))throw Error();
  if(!confirm('現在の撮影設定を保存済みの設定に戻しますか？'))return;
  people=data.people;cam=data.cam;index=0;sync();msg('読込完了')
 }catch{msg('読込できません')}};
 q('#apply').onclick=()=>{
  let t=state.t3;
  if(state.manualEdit)return msg('手動編集中です。先に完成文を保存してください');
  let edits=[];
  const append=(obj,k,v)=>{if(T3Parts.locked(k))return;if(!(obj[k]||'').includes(v))edits.push([obj,k,[obj[k],v].filter(Boolean).join(' ')])};
  let common=[];
  for(let [i,p] of people.entries()){
   if(p.id!==null){
    let target=t.people.find(a=>a.id===p.id);
    if(!target)return msg('登録人物が現在の下書きにいません');
    append(target,'pose',result.poses[i])
   }else common.push((people.length>1?'Subject '+(i+1)+': ':'')+result.poses[i])
  }
  if(common.length)append(t,'pose',common.join(' '));
  append(t,'camera',result.lens);
  if(edits.some(a=>a[2].length>4000))return msg('追記後の文字数が上限を超えます');
  if(!edits.length)return msg('固定中、または反映済みです');
  UX.checkpoint();for(let [obj,k,v] of edits)obj[k]=v;
  syncT3UI();render();d.close();toast('固定を除いて追記しました')
 };
 launch.onclick=()=>{
  let list=state.t3.people||[],sig=JSON.stringify([state.activeProject,list.map(p=>[p.id,p.name])]);
  if(prior!==sig){
   people=list.slice(0,8).map((p,i)=>figure(p.id,p.name||p.promptAlias||'人物 '+(i+1),(i-(Math.min(8,list.length)-1)/2)*60));
   if(!people.length)people=[figure(null,'モデル 1',0)];
   cam=camera();cam.dist=Math.max(310,people.length*155);index=0;prior=sig
  }
  msg(list.length>8?'先頭8人を表示':'保存は端末内1枠');d.showModal();sync()
 };
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(d.open)draw()}).observe(c.parentElement)
 else window.addEventListener("resize",()=>{if(d.open)draw()});
})();
