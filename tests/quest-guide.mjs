import assert from 'node:assert/strict';
import { guideMove, pinnedQuest, questTarget } from '../public/quest-guide.mjs';

const main = { id: 'main', text: 'Đưa Thợ Nêm về vòng nghỉ.', target: 'moc-tam', mapId: 'valley' };
const side = { id: 'side', side: true, text: 'Dò dấu ven bờ.' };
assert.equal(pinnedQuest([side, main]), main, 'Ghim mặc định phải ưu tiên việc chính');
assert.equal(pinnedQuest([side, main], 'side'), side, 'Ghim việc phụ thay cho việc chính');
assert.equal(pinnedQuest([side, main], null), undefined, 'Gỡ ghim cho phép ẩn mục tiêu');
assert.equal(pinnedQuest([main], 'side'), main, 'Việc phụ hoàn tất trả ghim về việc chính');

const moc = { id: 'moc-tam', name: 'Mộc Tầm', x: 560, y: 460 };
const escort = { id: 'tho-nem-di-cung', name: 'Thợ Nêm', x: 600, y: 307, nonInteractive: true };
const scene = { map: { id: 'valley' }, campaign: { markers: [moc, escort] }, monsters: [] };
const self = { x: 400, y: 460 };

const recovering = questTarget({ ...main, escortRecovery: { id: 'coc-trang', name: 'Cọc trắng', x: 600, y: 307 } }, scene, self);
assert.deepEqual({ x: recovering.x, y: recovering.y, id: recovering.id }, { x: 600, y: 307, id: escort.id },
  'Đích đón sau tải lại lấy vị trí Thợ Nêm từ snapshot');
assert.equal(recovering.label, 'Đón Thợ Nêm ở Cọc trắng');
assert.equal(questTarget(main, scene, self)?.id, moc.id, 'Dùng đích nhiệm vụ khi Thợ Nêm đã đi cùng');
const checkpoint = { id: 'coc-trang', name: 'Cọc trắng', x: 600, y: 307 };
assert.equal(questTarget({ ...main, choices: [{}], choicesMarkerId: checkpoint.id },
  { ...scene, campaign: { markers: [moc, checkpoint, escort] } }, self)?.id, checkpoint.id,
  'Đi tới điểm chọn lối trước khi tiếp tục về Mộc Tầm');
assert.equal(questTarget({ ...main, choices: [{}], choicesMarkerId: checkpoint.id },
  { ...scene, campaign: { markers: [moc, checkpoint, escort], story: { escort: { route: 'stone' } } } }, self)?.id, moc.id,
  'Sau khi chọn đường, chỉ tới mục tiêu của lối đã chọn');
assert.equal(questTarget({ ...main, mapId: 'another-map' }, scene, self), undefined, 'Không dùng nhầm mốc trùng ID ở vùng khác');
const chart = { id: 'ban-phan-dong', name: 'Bàn phân dòng', x: 1050, y: 550 };
const spillQuest = { id: 'spill', mapId: 'star', choicesMarkerId: chart.id, choices: [{ id: 'sendBeacon', action: 'chooseSpillRoute' }] };
const star = { ...scene, map: { id: 'star' }, campaign: { markers: [chart, checkpoint, escort], story: { escort: { route: 'stone' } } } };
assert.equal(questTarget(spillQuest, star, self), chart, 'Chọn lối bến ở Bàn phân dòng, kể cả sau khi đã chọn lối hộ tống Hồi I');

assert.deepEqual(guideMove(self, moc), { destination: { x: 510, y: 460 } },
  'Chỉ đường gửi tọa độ dừng trước NPC và không gửi lệnh tương tác');
assert.equal(guideMove({ x: 540, y: 460 }, moc), undefined,
  'Bấm Chỉ đường trong tầm không gửi lệnh, người chơi vẫn cần tương tác ở hiện trường');
assert.deepEqual(guideMove({ x: 510, y: 460 }, { ...moc, interactionRange: 38 }),
  { destination: { x: 528, y: 460 } }, 'Với van nước, dừng trong tầm 38 thay vì tầm NPC thông thường');

const huntSite = { name: 'Bàn Căn Mộc Ảnh', x: 710, y: 240 };
const hunt = { id: 'hunt', mapId: 'valley', target: 'root', type: 'kill', huntSite };
const enemy = { id: 'enemy-1', species: 'root', name: huntSite.name, x: 700, y: 220 };
assert.equal(questTarget(hunt, scene, self).respawning, true);
assert.deepEqual(guideMove(self, questTarget(hunt, scene, self), { stopDistance: 0, range: 0 }), { destination: { x: 710, y: 240 } });
assert.equal(questTarget(hunt, { ...scene, monsters: [enemy] }, self).id, 'enemy-1');
const publicBoss = { id: 'public', species: 'giam-trieu', x: 411, y: 462 };
const privateBoss = { id: 'private', species: 'giam-trieu', x: 535, y: 540, story: 'cuu-trieu-proof' };
const privateQuest = { ...hunt, target: 'giam-trieu', encounter: 'cuu-trieu-proof' };
assert.equal(questTarget(privateQuest, { ...scene, monsters: [publicBoss, privateBoss] }, self).id, 'private',
  'Chỉ đường tới đúng Giám Triều đối chứng kể cả khi cá thể công cộng đứng gần hơn');
assert.equal(questTarget({ ...privateQuest, huntSite: undefined }, { ...scene, monsters: [publicBoss] }, self), undefined,
  'Không dẫn sang bãi công cộng khi trận cá nhân chưa xuất hiện');

console.log('Nhiệm vụ: mặc định ghim chính tuyến, dùng đúng đích hộ tống, đi gần mục tiêu mà không tương tác.');

// UI-03 uses the server's exact step, including branches and temporary escort targets.
const {questPlan, sameAction, stepKey, routeCheck} = await import('../public/quest-guide.mjs');
const town = { id: 'lam-vu-thon', name: 'Lam Vụ Thôn', open: true };
const valley = { id: 'coc-lam-vu', name: 'Cốc Lam Vụ', open: true };
const stair = {id:'them-cong',name:'Thềm cống',x:942,y:375,kind:'gate'};
const valve = {id:'van-tren',name:'Van phụ trên',x:1003,y:413,kind:'gate'};
const root = {id:'m23',kind:'ban-can-moc-anh',name:'Bàn Căn Mộc Ảnh',x:1042,y:357,story:'upper-valve',hp:216};
const current = { id:'clv_main_04',mapId:valley.id,type:'interact',target:stair.id,stepNumber:1,stepTotal:3,text:'Lời gốc' };
const fight = {...current,type:'kill',target:root.kind,stepNumber:2,huntSite:{x:1042,y:357,name:root.name}};
const area = {map:valley, campaign:{quests:[current],markers:[stair,valve],regions:[town,valley]},monsters:[root]};
const home = {...area,map:town};
const plan = (q,here=area,player=self,options)=>questPlan(q,here,player,options);
assert.equal(plan(current,home).kind,'travel');
assert.equal(plan(current,home).point,undefined);
assert.equal(plan(current,home).hint,valley.name);
assert.equal(plan(current,{...home,campaign:{...home.campaign,regions:[town,{...valley,open:false}]}}).kind,'details');
assert.equal(plan(current).kind,'walk');
assert.equal(plan(current).title,'Kiểm tra Thềm cống');
assert.equal(plan(current,area,stair).label,'Kiểm tra');
assert.equal(plan({...current,stepNumber:3,target:valve.id},area,valve).label,'Gạt van');
assert.equal(plan({...current,target:'removed'}).kind,'details');
assert.equal(plan({...current,target:'removed'}).title,current.text);
assert.equal(plan({...current,type:'unknown'}).kind,'details');
assert.equal(plan(current,area,{...stair,reviveIn:10}).kind,'details');
assert.equal(plan(current,{...area,campaign:{...area.campaign,trial:{status:'active'}}}).kind,'details');
assert.equal(plan(fight,area,root).kind,'select');
assert.equal(plan(fight,area,root,{selected:root.id}).kind,'wait');
// An active repeatable patrol has a kill counter, but no numbered story step.
const {duocThuyenView} = await import('../duoc-thuyen.mjs');
const patrol = duocThuyenView({progress:{realm:1,mapId:valley.id,
  duocThuyen:{stage:'done',route:'people',survey:3,practice:0,hunt:{count:0}}}},0).huntQuest;
const wolf = {id:'wolf-1',kind:'wolf',x:824,y:395,hp:106};
const spirit = {id:'spirit-1',kind:'spirit',x:920,y:325,hp:144};
const patrolArea = {...area,monsters:[root,{...wolf,id:'escort',story:'escort'},wolf,spirit]};
assert.equal(plan(patrol,patrolArea,self).kind,'walk');
assert.equal(plan(patrol,patrolArea,wolf).point.id,wolf.id);
assert.equal(plan(patrol,patrolArea,wolf).kind,'select');
const emptied = {...patrolArea,monsters:patrolArea.monsters.slice(0,2)};
assert.equal(plan(patrol,emptied,patrol.huntSite).kind,'wait');
assert.equal(plan(patrol,emptied,patrol.huntSite).point.id,undefined);
assert.equal(plan(patrol,{...emptied,monsters:[...emptied.monsters,spirit]},wolf).point.id,spirit.id);
assert.equal(plan({...patrol,huntTargets:undefined},patrolArea,wolf).kind,'details');
assert.equal(plan(fight,{...area,monsters:[{...root,story:null}]},root).hint,'Chờ quái xuất hiện');
assert.equal(plan(fight,{...area,monsters:[{...root,hp:0}]}).kind,'walk');
assert.equal(plan(fight,{...area,monsters:[{...root,mirageHidden:true}]},root).point.id,undefined);
assert.equal(plan({...fight,huntSite:undefined},{...area,monsters:[]}).kind,'details');
assert.equal(sameAction(plan(fight,area,root),plan(fight,{...area,monsters:[{...root,id:'new'}]},root)),false);
assert.equal(sameAction(plan(current),plan(fight)),false);
assert.equal(sameAction(plan(current),plan(current,area,stair)),false);
const puzzle={...current, id:'clv_side_phu_tin',target:'phu-bo-lau',markerIds:['phu-dinh','phu-phong','phu-luu']};
const board={...stair,id:puzzle.target,kind:'shrine'};
assert.equal(plan(puzzle,{...area,campaign:{...area.campaign,markers:[board,valve]}}).point.id,board.id);
assert.equal(plan(puzzle,area,valve,{markerId:valve.id}).kind,'details');
const route={id:current.id,key:stepKey(current),mapId:valley.id,expires:8000,name:stair.name};
const transfer={...route,from:town.id};
assert.equal(plan(current,home,self,{walking:transfer}).kind,'stop');
assert.equal(routeCheck(transfer,home,self,500),'pending');
assert.equal(routeCheck(transfer,area,self,600),'continue');
assert.equal(routeCheck(transfer,area,self,8001),'expired');
assert.equal(routeCheck(transfer,area,{...self,reviveIn:1},600),'cancel');
assert.equal(routeCheck(transfer,{...area,campaign:{...area.campaign,quests:[fight]}},self,600),'cancel');
const walking={...route,destination:stair,last:self,moved:100};
assert.equal(routeCheck(walking,area,self,800),'pending');
assert.equal(routeCheck(walking,area,self,2400),'stuck');
assert.equal(routeCheck(walking,area,stair,500),'arrived');
assert.equal(routeCheck(walking,area,valve,800),'moving');
assert.equal(routeCheck(walking,home,self,800),'cancel');
const trackWolf={...walking,id:patrol.id,key:stepKey(patrol),huntId:wolf.id};
const activeHunt={...patrolArea,campaign:{...area.campaign,quests:[patrol]}};
assert.equal(routeCheck(trackWolf,activeHunt,self,800),'pending');
assert.equal(routeCheck(trackWolf,{...activeHunt,monsters:[spirit]},self,800),'cancel');
assert.equal(routeCheck(trackWolf,{...activeHunt,monsters:[{...wolf,hp:0}]},self,800),'cancel');
assert.equal(routeCheck(trackWolf,{...activeHunt,monsters:[{...wolf,id:'respawn'}]},self,800),'cancel');
console.log('UI-03: travel, arrival, stop, stale actions, branch IDs, hidden and absent monsters, wait and retry passed.');

// A wolf in the common pack awards hunting XP but never clears the private escort.
const { createWorld } = await import('../world.mjs');
const { newProgress } = await import('../campaign.mjs');
const credits=[];
const shared=createWorld({random:()=>.99,combatRandom:()=>.5,playtest:{practice:true,p0b1:true},
  onEvent:e=>{if(e.type==='xp_granted')credits.push([e.sourceId,e.credited]);}});
const escortState={...newProgress('B',valley.id),quest:1,step:1,xp:100,
  actOne:{escortRoute:'stone',stoneStarted:true}};
const hunter=shared.addPlayer('B',{progress:escortState});
shared.connect(hunter);
const field=()=>shared.snapshot(hunter);
const ordinary=field().monsters.find(m=>m.kind==='wolf'&&!m.story);
const ambush=field().monsters.find(m=>m.story==='escort');
assert.ok(ordinary&&ambush&&ordinary.id!==ambush.id);
Object.assign(hunter,{x:ordinary.x-48,y:ordinary.y});
shared.input(hunter,{seq:1,skill:'pulse',target:ordinary.id});
shared.input(hunter,{seq:2,skill:'strike',target:ordinary.id});
assert.deepEqual(credits,[['wolf',24]]);
assert.equal(escortState.xp,124);
assert.equal(escortState.kills,1);
assert.equal(escortState.step,1);
assert.ok(!escortState.actOne.stoneCleared);
assert.ok(!field().monsters.some(m=>m.id===ordinary.id));
assert.ok(field().monsters.some(m=>m.id===ambush.id&&m.hp===ambush.hp));
const escortQuest=field().campaign.quests.find(q=>q.id==='clv_main_02');
assert.equal(escortQuest.type,'kill');
assert.equal(escortQuest.target,'wolf');
console.log('Lang Sương chung +24 tu vi, vẫn ở bước 2 của hộ tống và giữ nguyên Lang Sương riêng.');

import { fieldObjective, firstTrialGuide, ascension, firstTrialTransition, trialBand } from '../public/quest-guide.mjs';

{
  const stone = { id: 'bia-da', name: 'Bia Thử Mạch', x: 240, y: 100 };
  const b = { status: 'travel', pointId: stone.id, pointName: stone.name, mapId: 'clv', mapName: 'Cốc Lam Vụ' };
  const c = { realm: 0, markers: [stone], quests: [side], breakthrough: b, trial: { status: 'ready', rounds: 3 },
    regions: [{ id: 'clv', name: b.mapName, open: true }] };
  const field = { campaign: c, map: { id: 'clv' } };
  const plan = (pos = self, opts) => questPlan(firstTrialGuide(c), field, pos, opts);
  assert.equal(firstTrialGuide(c), undefined);
  c.p0c = true;
  assert.equal(fieldObjective(c, side.id), side);
  assert.equal(fieldObjective(c, null).target, stone.id);
  const walk = plan();
  assert.equal(walk.kind, 'walk');
  const route = { id: walk.id, key: walk.key, mapId: 'clv', destination: stone, last: self };
  const stop = plan(self, { walking: route });
  assert.equal(stop.kind, 'stop');
  field.map.id = 'thon';
  assert.equal(plan().kind, 'travel');
  c.regions[0].open = false;
  assert.equal(plan().kind, 'details');
  field.map.id = 'clv';
  b.status = 'ready';
  const enter = plan(stone, { walking: route });
  assert.equal(enter.kind, 'enter');
  assert.equal(sameAction(stop, enter), false);
  assert.equal(sameAction(walk, enter), false);
  c.trialResult = { result: 'left' };
  assert.equal(plan(stone).label, 'Vào ải');
  c.trialResult.result = 'failed';
  assert.equal(plan(stone).label, 'Thử lại');
  b.status = 'travel';
  assert.equal(plan().label, 'Về bia');
  b.status = 'xp';
  b.xpMissing = 10;
  b.source = { mapId: 'clv', name: 'Lang Sương', point: { x: 240, y: 100, hunt: true } };
  assert.equal(plan().label, 'Tới bãi');
  assert.equal(plan(stone).kind, 'wait');
  b.status = 'quest';
  c.quests.push(main);
  assert.equal(fieldObjective(c), main);
  b.status = 'active';
  c.trial = { status: 'active', round: 2, rounds: 3, attemptId: 'a', hits: 1, hazards: [], remainingMs: 600 };
  assert.equal(trialBand(c).hint, 'Chuẩn bị đợt tiếp');
  assert.equal(trialBand(c).timer, '');
  Object.assign(c.trial, { hazards: [{}, {}], remainingMs: 1320 });
  assert.match(trialBand(c).timer, /1,3/);
  assert.match(trialBand(c).hint, /cả hai vòng/);
  const won = { p0c: true, realm: 1, pathAvailable: true, trialResult: { result: 'won', attemptId: 'a' },
    breakthrough: { status: 'path' } };
  assert.equal(ascension(c, won), true);
  assert.equal(ascension(won, won), false);
  assert.equal(ascension(undefined, won), false);
  assert.equal(ascension(c, { ...won, trialResult: { result: 'won', attemptId: 'b' } }), false);
  const lamDo = { id: 'ttm_main_01', target: 'lam-do' };
  const chosen = { p0c: true, realm: 1, pathLocked: true, quests: [side, lamDo], breakthrough: { status: 'quest' } };
  const unpinned = firstTrialTransition(won, chosen, null);
  assert.equal(unpinned.pathChosen, true);
  assert.equal(fieldObjective(chosen, unpinned.pin), lamDo, 'Sau khi gỡ ghim rồi chọn phái, trở lại gặp Lam Độ');
  assert.equal(fieldObjective(chosen, firstTrialTransition(won, chosen, side.id).pin), side);
  assert.equal(firstTrialTransition(chosen, chosen, null).pin, null);
  assert.equal(firstTrialTransition(won, { ...chosen, p0c: false }, null).pin, null);

  const failed = { ...c, trial: { status: 'ready' }, breakthrough: { ...b, status: 'travel' },
    trialResult: { result: 'failed', attemptId: 'a' } };
  const feedback = (before, after, pin = side.id) => firstTrialTransition(before, after, pin).feedback;
  assert.equal(feedback(c, failed), 'Trúng 2 đợt nước. Hãy ra khỏi cả hai vòng.');
  assert.equal(feedback(failed, failed), undefined);
  assert.equal(feedback(undefined, failed), undefined);
  assert.equal(feedback(c, failed, null), undefined);
  assert.equal(feedback(c, failed, 'missing'), undefined);
  assert.equal(feedback(c, { ...failed, trialResult: { result: 'failed', attemptId: 'b' } }), undefined);
  for (const result of ['left', 'disconnect']) {
    assert.equal(feedback(c, { ...failed, trialResult: { result, attemptId: 'a' } }), undefined);
  }
  c.realm = 1;
  assert.equal(firstTrialGuide(c), undefined);
  assert.equal(trialBand(c), undefined);
}
console.log('P0c HUD: pin, travel, gate, stale release, XP, retry, water cues and one-shot ascension passed.');
