const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const Engine=require('./elden-ring/engine.js');
const root=path.resolve(__dirname,'..');
const unpack=file=>{const p=JSON.parse(fs.readFileSync(path.join(root,file)));if(p.parts)p.data=p.parts.map(part=>fs.readFileSync(path.join(root,path.dirname(file),part.file),'utf8')).join('');return JSON.parse(zlib.gunzipSync(Buffer.from(p.data,'base64')));};
const data=unpack('data/elden-ring-payload.json'),runtime=unpack('data/elden-ring-skills/runtime/manifest.json');
const e=Engine.create(data,undefined,runtime),stats={vig:40,mnd:20,end:25,str:40,dex:40,int:40,fai:40,arc:40};
const ls='weapon:2000000:0:base',uchi='weapon:9000000:0:base',moon='weapon:9060000:-1:base';
const enemy=data.enemies.find(x=>x.journey==='NG'&&x.name.includes('Margit'));
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const sim=(skillId,actionId,variant=ls,extra={})=>e.skillSimulation(variant,stats,{skillId,actionId,enemy,...extra});
assert.equal(Object.keys(runtime.skills).length,267);
// Known pilot constants are independent of the runtime compiler's classification.
for(const [id,action,weapon,mv,fp,physical] of [
 [100,'100:a600_040000',ls,240,20,'Phys'],[101,'101:a601_040000',ls,187,9,'Pierce'],
 [114,'114:a614_040060',uchi,190,10,'Slash'],[114,'114:a614_040070',uchi,245,15,'Slash'],
 [115,'115:a615_040060',ls,200,6,'Phys'],[115,'115:a615_040070',ls,240,8,'Pierce']]){
 const result=sim(id,action,weapon),r=e.weapon(weapon,stats);
 assert.equal(result.status,'model_only');assert.equal(result.fp,fp);assert.equal(result.hits.length,1);
 near(result.total,e.hitDamage(Array.from({length:5},(_,t)=>(r.attack[t]||0)*mv/100),enemy,physical).total);
 near(result.damagePerFp,result.total/fp);assert.equal(result.dps,null);
}
const normal=sim(100,'100:a600_040000'),empty=sim(100,'100:a600_040005');
assert.ok(empty.total<normal.total);assert.equal(empty.fp,0);assert.equal(empty.damagePerFp,null);
assert.equal(sim(114,'114:a614_040060',ls).total,null,'illegal Unsheathe weapon');
assert.equal(sim(1178,'1178:a778_040060',ls).total,null,'fixed skill bound to Moonveil');
assert.equal(e.skillSimulation(ls,{...stats,str:1,dex:1},{skillId:100,actionId:'100:a600_040000',enemy}).status,'unusable');
assert.ok(sim(100,'100:a600_040000',ls,{upgrade:0}).total<normal.total);
assert.ok(sim(100,'100:a600_040000',ls,{twoHand:true}).total>normal.total);
const raw=sim(100,'100:a600_040000',ls,{scope:'raw'});near(sim(100,'100:a600_040000',ls,{scope:'raw',multiplier:2}).total,raw.total*2);
// Split elemental AR is reduced by defense separately. PvP final rates are not used in PvE.
const magic='weapon:2000000:8:base',rMagic=e.weapon(magic,stats);
near(sim(115,'115:a615_040060',magic).total,e.hitDamage(Array.from({length:5},(_,t)=>(rMagic.attack[t]||0)*2),enemy,'Phys').total);
// DLC ash absent from the reference compatibility sheet uses raw flags plus exact animation users.
assert.ok(e.skillVariants(4150).some(v=>v.id===ls));
assert.equal(runtime.skills[4150].availability_evidence[ls],'raw_category_affinity_and_animation_user_candidate');
const savage=sim(4150,'4150:a882_040010'),ar=e.weapon(ls,stats).attack;
assert.equal(savage.hits.length,2);assert.equal(savage.fp,10);assert.equal(savage.total,null);
assert.equal(savage.hits[0].reason,'special_behavior','unreviewed behavior does not become a complete total');
near(sim(4150,'4150:a882_040010',ls,{selectedWindows:[1]}).total,e.hitDamage(Array.from({length:5},(_,t)=>(ar[t]||0)*1.55),enemy,'Phys').total);
assert.equal(sim(4150,'4150:a882_040010',ls,{selectedWindows:[1]}).damagePerFp,null,'partial selection is not full action efficiency');
const double=sim(112,'112:a612_040000');assert.equal(double.hits.length,2);
const perHit=[92,105].map(mv=>e.hitDamage(Array.from({length:5},(_,t)=>(ar[t]||0)*mv/100),enemy,'Phys').total);
near(double.total,perHit[0]+perHit[1]);
assert.ok(Math.abs(double.total-e.hitDamage(Array.from({length:5},(_,t)=>(ar[t]||0)*1.97),enemy,'Phys').total)>1,'defense not applied after summing');
assert.equal(sim(4150,'4150:a882_040010',ls,{selectedWindows:[]}).total,null,'no selected hits is unknown');
// Projectile and parent/child aliases cannot silently disappear into a full skill total.
const composite=sim(1178,'1178:a778_040060',moon);
assert.equal(composite.status,'unsupported');assert.equal(composite.total,null);assert.equal(composite.modeledTotal,null);
assert.equal(composite.damagePerFp,null);
assert.equal(composite.hits[0].reason,'special_behavior');assert.equal(composite.hits[1].reason,'ambiguous_components');
assert.equal(sim(1178,'1178:a778_040060',moon,{selectedWindows:[0]}).total,null,'unreviewed blade behavior remains unknown');
assert.equal(sim(600,'').total,null,'buff is not zero damage');
const unknown=sim(102,'102:a602_040000');assert.ok(unknown.total>0);assert.equal(unknown.fp,null);assert.equal(unknown.damagePerFp,null);
const manual=sim(102,'102:a602_040000',ls,{fpOverride:12});assert.equal(manual.fpSource,'manual');near(manual.damagePerFp,manual.total/12);
assert.equal(sim(102,'102:a602_040000',ls,{fpOverride:0}).damagePerFp,null);
assert.equal(sim(100,'100:a600_040000',ls,{multiplier:NaN}).status,'error');
assert.equal(sim(102,'102:a602_040000',ls,{fpOverride:-1}).status,'error');
assert.equal(sim(100,'100:a600_040000',ls,{selectedWindows:[99]}).status,'error');
// Fixed-affinity does not imply a fixed ash. Bows and perfume bottles keep their original affinity.
for(const [sid,weapon] of [[404,'weapon:41000000:-1:base'],[405,'weapon:40000000:-1:base'],
 [406,'weapon:41000000:-1:base'],[4040,'weapon:61500000:-1:base'],[4050,'weapon:61510000:-1:base']]){
 assert.ok(e.skillVariants(sid).some(v=>v.id===weapon),`missing fixed-affinity ash candidate ${sid}`);
 assert.ok(e.skillActions(sid,weapon).length>0);assert.ok(!e.skillVariants(sid).some(v=>v.id===ls));
}
assert.ok(e.skillVariants(4210).length>0);assert.ok(!e.skillVariants(4210).some(v=>v.weapon_id==='weapon:42030000'),'unique Erdtree Greatbow cannot change ash');
assert.ok(!e.skillVariants(100).some(v=>v.weapon_id==='weapon:41000000'),'Lion claw cannot be put on a bow');
const missing=e.skillSimulation('weapon:21530000:-1:base',stats,{skillId:5320,actionId:'5320:a933_040000',enemy});
assert.equal(missing.total,null);assert.deepEqual(missing.reasons,['missing_dependency']);assert.ok(missing.missingDependencies.includes('effect:102370'));
const crucifixion=e.skillVariants(5220)[0],grab=sim(5220,'5220:a923_040090',crucifixion.id);
assert.equal(grab.total,null);assert.ok(grab.reasons.includes('grab_condition'));
assert.equal(sim(5220,'5220:a923_040090',crucifixion.id,{scope:'raw'}).total,null,'raw scope also requires verified grab conditions');
assert.ok(e.skillActions(503,ls).some(a=>a.id==='503:a712_040000'));
assert.deepEqual(sim(503,'503:a712_040000').reasons,['attack_reference_missing']);
const buffChoice=e.validateSkillSettings({skillId:600});
assert.ok(buffChoice.actionId);assert.equal(e.skillSimulation(buffChoice.variantId,stats,{...buffChoice,enemy}).total,null);
assert.equal(e.skillSimulation(buffChoice.variantId,stats,{...buffChoice,enemy}).reasons[0],'support_action');
const oldChoice={skillId:112,variantId:ls,actionId:'112:a612_040000',selectedWindows:[1],fpOverride:12};
const switched=e.selectSkillSettings(oldChoice,{skillId:1018,variantId:'weapon:2080000:-1:base',actionId:''});
assert.equal(switched.fpOverride,null);assert.equal(switched.selectedWindows,null);
assert.equal(e.selectSkillSettings(oldChoice,{variantId:'weapon:2000000:8:base'}).fpOverride,12,'same action keeps its FP assumption');
assert.equal(e.selectSkillSettings(oldChoice,{actionId:'112:a612_040010'}).fpOverride,null);
assert.equal(e.validateSkillSettings({...oldChoice,actionId:'missing'}).fpOverride,null,'fallback action cannot inherit FP');
assert.equal(sim(102,'102:a602_040000',ls,{selectedWindows:[],fpOverride:12}).fp,12,'manual FP survives no selected hit');
const state={schema:1,stats,className:'Vagabond',settings:{},weapons:[],armor:[],talismans:[],memorized:[],compare:[],
 skillSimulation:{skillId:4150,variantId:ls,actionId:'4150:a882_040010',selectedWindows:[1],fpOverride:null}};
assert.deepEqual(e.validateState(JSON.parse(JSON.stringify(state))).skillSimulation,state.skillSimulation);
delete state.skillSimulation;assert.equal(e.validateState(state).skillSimulation.skillId,100,'old saves migrate');
let checked=0;
for(const component of Object.values(runtime.components))if(component.reason===null){
 assert.equal(component.flat.every(x=>x===0),true);assert.equal(component.bullet_id,null);
 assert.ok(component.mv.every(Number.isFinite));checked++;
}
assert.equal(checked,1848,'review changes to component eligibility with the fixed source snapshot');
const audit=JSON.parse(fs.readFileSync(path.join(root,'data/elden-ring-skills/all/audit.json')));
assert.equal(Object.keys(runtime.skills).length,audit.counts.player_linked_candidates);
assert.equal(Object.keys(runtime.actions).length,audit.counts.skill_animation_actions);
const csv=fs.readFileSync(path.join(root,'data/elden-ring-skills/simulator-coverage.csv'),'utf8').trim().split('\n');
assert.equal(csv.length,268);
assert.equal(csv[0],'skill_id,name_ja,name_en,kind,status,weapon_variants,actions,complete_actions,partial_actions,unmodeled_actions,shortage_complete,shortage_partial,shortage_unmodeled,actions_without_hit_data,mapped_fp_actions,complete_with_positive_fp,suggested_fp_actions,missing_dependencies,reasons,version,measured');
assert.equal(e.validateSkillSettings({skillId:114}).actionId,'114:a614_040060');
assert.equal(e.validateSkillSettings({skillId:114,variantId:uchi,actionId:'114:a614_040050'}).actionId,'114:a614_040050');
assert.equal(runtime.actions['102:a602_040000'].suggested_fp,16);
assert.equal(runtime.actions['102:a602_040005'].suggested_fp,null);
const shield='weapon:30000000:0:base';
for(const actionId of ['702:a752_040035','702:a752_040045']){
 const blocked=sim(702,actionId,shield,{fpOverride:12});
 assert.equal(blocked.total,null);assert.equal(blocked.fp,null);assert.equal(blocked.damagePerFp,null);
 assert.equal(blocked.hits.length,2);assert.ok(blocked.hits.every(h=>h.type==='Bullet'&&h.reason==='projectile_formula'));
 assert.equal(e.validateSkillSettings({skillId:702,variantId:shield,actionId,fpOverride:12}).fpOverride,null);
}
const corpse='1177:a777_040020',rivers='weapon:9040000:-1:base';
for(const scope of ['raw','enemy']){
 const x=sim(1177,corpse,rivers,{scope,fpOverride:10});
 assert.deepEqual(x.conflicts,[[0,1]]);assert.ok(x.hits.every(h=>h.damage>0));
 for(const key of ['total','modeledTotal','power','damagePerFp'])assert.equal(x[key],null);
 const single=sim(1177,corpse,rivers,{scope,fpOverride:10,selectedWindows:[1]});
 assert.equal(single.total,x.hits[1].damage);assert.equal(single.damagePerFp,null);
}
for(const [sid,base,max] of [[101,21100000,0],[101,21510000,0],[105,23120000,0],[125,13000000,0],[125,13010000,0],
 [125,13040000,0],[303,30000000,0],[113,23000000,5],[221,10010000,5],[101,6020000,12],[105,17060000,12],[101,17510000,12]]){
 for(let i=0;i<=12;i++)assert.equal(runtime.skills[sid].legal_variants.includes('weapon:'+base+':'+i+':base'),i<=max,sid+' / '+base+' / '+i);
}
assert.equal(e.validateSkillSettings({skillId:101,variantId:'weapon:21100000:2:base'}).variantId,'weapon:21100000:0:base');
assert.ok(runtime.skills[102].legal_variants.includes('weapon:17510000:1:base'));
assert.deepEqual(sim(1018,'1018:a835_040000','weapon:2080000:-1:base').reasons,['other_skill_section']);
const high={vig:99,mnd:99,end:99,str:99,dex:99,int:99,fai:99,arc:99};
let pairs=0,shortages=0,suggestions=0,shortageTotals=0,otherSections=0,conflicts=0;
const statuses=[0,0,0],positive=[],seen=new Set();
const quoted=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
for(const [row,skill] of Object.values(runtime.skills).entries()){
 const variants=e.skillVariants(skill.id),actions=skill.actions.map(id=>runtime.actions[id]);
 assert.ok(variants.length&&actions.length);assert.equal(variants.length,skill.legal_variants.length);
 const main=[0,0,0],low=[0,0,0],reasons=new Set(),bestByWeapon=new Map();
 let positiveActions=0;
 for(const a of actions){
  assert.equal(a.skill_id,skill.id);let best=0;
  const shortage=a.fp_branch==='insufficient_fp';
  if(shortage)shortages++;
  if(a.suggested_fp){suggestions++;assert.equal(a.fp,null);assert.equal(a.suggested_fp,skill.costs.L2);assert.ok(!shortage);}
  if(a.calculation_blocker==='other_skill_section')otherSections++;
  if(a.calculation_blocker)reasons.add(a.calculation_blocker);
  if(!a.windows.length)reasons.add(a.kind);
  if(a.fp===null)reasons.add(shortage?'shortage_cost_unknown':'input_cost_unmapped');
  if(!variants.some(v=>a.weapon_ids.includes(v.weapon_id)))reasons.add('action_weapon_unverified');
  for(const v of variants){
   const out=e.skillSimulation(v,high,{skillId:skill.id,actionId:a.id,enemy,fpOverride:shortage?12:null});pairs++;
   const score=out.status==='model_only'?2:out.status==='partial'?1:0;
   assert.equal(score,e.skillModel(a,v.weapon_id),a.id+' / '+v.id);
   if(shortage){assert.equal(out.damagePerFp,null);assert.ok(out.fp===null||out.fp===0);}
   else bestByWeapon.set(v.weapon_id,Math.max(bestByWeapon.get(v.weapon_id)||0,score));
   if(a.calculation_blocker||!a.weapon_ids.includes(v.weapon_id))assert.equal(out.modeledTotal,null);
   if(!a.weapon_ids.includes(v.weapon_id))assert.equal(out.fp,null);
   if(score===2){assert.ok(out.total>0);assert.equal(out.hits.length,a.windows.length);}
   else assert.equal(out.total,null);
   const hits=out.hits.filter(h=>h.damage!==null);
   for(const h of out.hits)if(h.reason)reasons.add(h.reason);
   assert.ok(hits.every(h=>h.type!=='Bullet'));
   if(hits.some(h=>hits.some(k=>k.index!==h.index&&h.range[0]<k.range[1]&&k.range[0]<h.range[1]&&
     h.range[0]<h.range[1]&&k.range[0]<k.range[1]))){
    conflicts++;reasons.add('overlapping_hits');assert.equal(out.modeledTotal,null);assert.equal(out.damagePerFp,null);
   }
   best=Math.max(best,score);
  }
  (shortage?low:main)[best]++;
  if(!shortage&&best===2&&a.fp>0)positiveActions++;
 }
 const rank=main[2]?2:main[1]?1:0,status=['unmodeled','partial_only','complete_action_candidate'][rank];
 statuses[rank]++;if(positiveActions)positive.push(skill.id);if(low[2])shortageTotals++;
 const initial=e.validateSkillSettings({skillId:skill.id});
 assert.equal(e.skillModel(runtime.actions[initial.actionId],e.catalogs.variants.get(initial.variantId).weapon_id),rank);
 for(const v of new Map(variants.map(v=>[v.weapon_id,v])).values()){
  const choice=e.validateSkillSettings({skillId:skill.id,variantId:v.id}),a=runtime.actions[choice.actionId];
  assert.notEqual(a.fp_branch,'insufficient_fp');assert.notEqual(a.calculation_blocker,'other_skill_section');
  assert.equal(e.skillModel(a,v.weapon_id),bestByWeapon.get(v.weapon_id)||0);
  for(const item of e.skillActions(skill.id,v.id))seen.add(item.id);
 }
 const counts={complete_actions:main[2],partial_actions:main[1],unmodeled_actions:main[0],
  shortage_complete:low[2],shortage_partial:low[1],shortage_unmodeled:low[0],
  actions_without_hit_data:actions.filter(a=>!a.windows.length).length,mapped_fp_actions:actions.filter(a=>a.fp!==null).length,
  complete_with_positive_fp:positiveActions,suggested_fp_actions:actions.filter(a=>a.suggested_fp).length};
 const sorted=[...reasons].sort();
 assert.deepEqual(skill.coverage,{...counts,status,reasons:sorted},'coverage '+skill.id);
 assert.equal(csv[row+1],[skill.id,skill.name_ja,skill.name_en,skill.kind,status,variants.length,actions.length,
  ...Object.values(counts),skill.missing_dependencies.join(';'),sorted.join(';'),'1.17',false].map(quoted).join(','));
}
assert.deepEqual(seen,new Set(Object.keys(runtime.actions)));
assert.deepEqual(statuses,[138,57,72]);assert.deepEqual(positive,[100,101,114,115,4150]);
assert.deepEqual([shortages,shortageTotals,suggestions,otherSections,pairs],[608,128,18,66,655228]);
const summary=runtime.summary;
assert.deepEqual([summary.skills_unmodeled,summary.skills_partial_only,summary.skills_with_complete_action],statuses);
assert.deepEqual([summary.shortage_actions,summary.skills_with_shortage_total,summary.suggested_fp_actions,summary.skills_with_positive_fp_total],
 [shortages,shortageTotals,suggestions,positive.length]);
console.log('PASS: skill constants, FP branches, eligibility, all 267 CSV rows, '+seen.size+' actions, '+pairs+' action/variant pairs, '+conflicts+' overlapping combinations');
