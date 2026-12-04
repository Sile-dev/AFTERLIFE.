import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = (id) => document.getElementById(id);
const boot = $('boot'), shell = $('game-shell');
const canvas = $('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9a9b91);
scene.fog = new THREE.Fog(0x9a9b91, 55, 250);

const camera = new THREE.PerspectiveCamera(66, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer:coarse)').matches ? 1.0 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !matchMedia('(pointer:coarse)').matches;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

scene.add(new THREE.HemisphereLight(0xdde5ee,0x4b463d,2.0));
const sun = new THREE.DirectionalLight(0xffe1b0,2.4);
sun.position.set(-45,80,35); sun.castShadow=true;
sun.shadow.mapSize.set(matchMedia('(pointer:coarse)').matches ? 512 : 1024,matchMedia('(pointer:coarse)').matches ? 512 : 1024); sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const mats={
 ground:mat(0x77766a), road:mat(0x292b2c), sidewalk:mat(0xaaa69a), white:mat(0xd6d0c2),
 brick:mat(0x806b5b), tan:mat(0xa18b70), concrete:mat(0x777b7b), dark:mat(0x25292b),
 glass:new THREE.MeshStandardMaterial({color:0x273a43,metalness:.35,roughness:.25}),
 gold:mat(0xc39a51), red:mat(0x873e37), green:mat(0x475c4c), skin:mat(0x956b4e),
 player:mat(0x202326), pants:mat(0x242a35), tire:mat(0x111111), car:mat(0x7c302a)
};
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(x,y,z,sx,sy,sz,material,cast=true){
 const m=new THREE.Mesh(boxGeo,material); m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;
}
function cylinder(x,y,z,r,h,material,segments=10){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),material);m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m;
}

// District ground and street grid.
box(0,-.55,0,260,1,260,mats.ground,false);
for(let z=-100;z<=100;z+=40){
 box(0,-.03,z,250,.12,13,mats.road,false);
 box(0,.035,z-7.5,250,.18,2.2,mats.sidewalk,false);
 box(0,.035,z+7.5,250,.18,2.2,mats.sidewalk,false);
 for(let x=-115;x<115;x+=18) box(x,.045,z,.9,.025, .22, mats.white,false);
}
for(let x=-100;x<=100;x+=45){
 box(x,-.02,0,12,.12,250,mats.road,false);
 box(x-7.2,.04,0,2,.18,250,mats.sidewalk,false);
 box(x+7.2,.04,0,2,.18,250,mats.sidewalk,false);
}

// Building blocks with varied facades, rooflines, windows and shop signs.
const buildings=[];
function building(x,z,w,d,h,material,seed=0){
 const base=box(x,h/2,z,w,h,d,material);
 box(x,h+.18,z,w+.4,.36,d+.4,mats.dark);
 for(let yy=2.2;yy<h-1;yy+=2.8){
  for(let xx=-w/2+1.4;xx<w/2-0.5;xx+=2.6){
   box(x+xx,yy,z-d/2-.065,1.25,1.25,.12,mats.glass,false);
   box(x+xx,yy,z+d/2+.065,1.25,1.25,.12,mats.glass,false);
  }
 }
 // street-level signage and awning
 box(x,h*.34,z-d/2-.18,w*.72,.65,.18,seed%2?mats.red:mats.gold,false);
 buildings.push({x,z,w,d,h,mesh:base});
}
const blocks=[
 [-24,-25,24,20,15], [24,-25,28,20,22],[-24,15,25,22,19],[24,15,28,22,13],
 [-69,-25,25,24,17],[68,-25,26,24,26],[-69,15,25,22,12],[68,15,25,22,19],
 [-24,58,26,24,16],[24,58,26,24,23],[-69,58,25,22,18],[68,58,25,22,14],
 [-24,-68,28,24,20],[24,-68,27,24,16],[-69,-68,24,24,13],[68,-68,25,24,22]
];
blocks.forEach((b,i)=>building(...b,i%3===0?mats.brick:i%3===1?mats.tan:mats.concrete,i));

// Street props, lamps, palms and dumpsters.
for(let z=-85;z<=85;z+=26) for(let x=-95;x<=95;x+=26){
 if(Math.abs(x)%45<10) continue;
 cylinder(x,.9,z,.16,1.8,mats.dark,8);box(x,1.9,z,.5,.18,.5,mats.gold,false);
}
for(let i=0;i<26;i++){
 const x=((i*37)%190)-95,z=((i*61)%190)-95;
 if(Math.abs(x%45)<9||Math.abs(z%40)<8) continue;
 cylinder(x,1.7,z,.23,3.4,mat(0x594c38),7);
 const crown=new THREE.Mesh(new THREE.ConeGeometry(1.7,3.8,7),mat(0x344b39));crown.position.set(x,4.8,z);crown.castShadow=true;scene.add(crown);
}
for(const p of [[-10,8,-12],[55,8,30],[-52,8,52],[42,8,-48]]) box(p[0],.6,p[2],2,1.2,1.2,mat(0x3d4a40));

// Basketball court / story meeting point.
box(-8,.08,74,24,.18,14,mat(0x5a5144),false);
box(-8,.19,74,22,.05,12,mat(0x9a8d74),false);
for(let x=-18;x<=2;x+=20) {
 cylinder(x,3,74, .08,6,mats.dark,8);
 box(x,5.9,74,2,.15,.2,mats.white,false);
 box(x,5.3,74,1.4,.12,.15,mats.red,false);
}
for(let z=69;z<=79;z+=10) box(-8,.23,z,22,.04,.08,mats.white,false);

// Simple low-poly sedan.
function makeCar(x,z,rot=0){
 const g=new THREE.Group();
 const paint=new THREE.MeshStandardMaterial({color:0x343c45,metalness:.62,roughness:.29});
 const darkPaint=new THREE.MeshStandardMaterial({color:0x171b1e,metalness:.45,roughness:.35});
 const glass=new THREE.MeshPhysicalMaterial({color:0x233943,metalness:.35,roughness:.12,transparent:true,opacity:.94,clearcoat:1,clearcoatRoughness:.08});
 const rubber=new THREE.MeshStandardMaterial({color:0x090a0b,roughness:.96});
 const chrome=new THREE.MeshStandardMaterial({color:0x9ba5a7,metalness:.88,roughness:.22});
 const body=new THREE.Mesh(new THREE.BoxGeometry(4.65,.82,2.08),paint);body.position.y=.82;body.castShadow=true;body.receiveShadow=true;g.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.35,.24,1.98),paint);hood.position.set(1.48,1.28,0);g.add(hood);
 const trunk=new THREE.Mesh(new THREE.BoxGeometry(.92,.2,1.96),paint);trunk.position.set(-1.72,1.25,0);g.add(trunk);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(2.35,.9,1.72),paint);cabin.position.set(-.22,1.55,0);cabin.castShadow=true;g.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.58,.12,1.62),darkPaint);roof.position.set(-.23,2.03,0);g.add(roof);
 // Large inset side windows and windshield panels.
 for(const side of [-1,1]){
  const sideGlass=new THREE.Mesh(new THREE.BoxGeometry(1.78,.57,.035),glass);sideGlass.position.set(-.22,1.62,side*.872);g.add(sideGlass);
  const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(.48,.54,.035),glass);rearGlass.position.set(-1.12,1.62,side*.872);g.add(rearGlass);
  const mirror=new THREE.Mesh(new THREE.BoxGeometry(.25,.15,.2),chrome);mirror.position.set(.78,1.48,side*1.02);g.add(mirror);
 }
 const windshield=new THREE.Mesh(new THREE.BoxGeometry(.055,.66,1.58),glass);windshield.position.set(.99,1.64,0);windshield.rotation.z=-.16;g.add(windshield);
 const rearWindow=new THREE.Mesh(new THREE.BoxGeometry(.055,.58,1.52),glass);rearWindow.position.set(-1.42,1.63,0);rearWindow.rotation.z=.18;g.add(rearWindow);
 // Grille, bumpers, headlamps and rear lamps.
 const grille=new THREE.Mesh(new THREE.BoxGeometry(.055,.34,.88),darkPaint);grille.position.set(2.34,.83,0);g.add(grille);
 for(const side of [-1,1]){
  const head=new THREE.Mesh(new THREE.BoxGeometry(.09,.24,.48),new THREE.MeshStandardMaterial({color:0xffe7b4,emissive:0xffc66e,emissiveIntensity:.55}));head.position.set(2.36,1.08,side*.68);g.add(head);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.09,.24,.42),new THREE.MeshStandardMaterial({color:0x8e1715,emissive:0x5d0806,emissiveIntensity:.3}));tail.position.set(-2.36,1.02,side*.7);g.add(tail);
 }
 for(const xx of [-2.25,2.25]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(.18,.2,2.18),chrome);bumper.position.set(xx,.48,0);g.add(bumper)}
 const wheels=[];
 for(const wx of [-1.48,1.48])for(const wz of [-1.08,1.08]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.3,20),rubber);tire.rotation.x=Math.PI/2;tire.position.set(wx,.48,wz);tire.castShadow=true;g.add(tire);wheels.push(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.315,16),chrome);rim.rotation.x=Math.PI/2;rim.position.copy(tire.position);g.add(rim);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.325,12),darkPaint);hub.rotation.x=Math.PI/2;hub.position.copy(tire.position);g.add(hub);
 }
 g.userData.wheels=wheels;g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);return g;
}
// Character builder: readable low-poly human silhouettes.
function makePerson(shirt,pants,skinColor=0x956b4e){
 const g=new THREE.Group();
 const shirtMat=new THREE.MeshStandardMaterial({color:shirt,roughness:.92});
 const pantsMat=new THREE.MeshStandardMaterial({color:pants,roughness:.95});
 const skinMat=new THREE.MeshStandardMaterial({color:skinColor,roughness:.78});
 const shoeMat=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.9});
 const hairMat=new THREE.MeshStandardMaterial({color:0x171412,roughness:1});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.62,5,9),shirtMat);torso.position.y=1.58;torso.scale.set(1,.98,.72);torso.castShadow=true;g.add(torso);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.22,10),skinMat);neck.position.y=2.06;g.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.235,16,12),skinMat);head.position.y=2.34;head.scale.set(.9,1.12,.92);head.castShadow=true;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.24,14,9,0,Math.PI*2,0,Math.PI*.52),hairMat);hair.position.set(0,2.47,0);hair.scale.set(.98,.62,.98);g.add(hair);
 // Ears, nose and subtle eyes create a readable face at gameplay distance.
 for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.055,8,7),skinMat);ear.position.set(side*.225,2.34,0);g.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:0x171514}));eye.position.set(side*.085,2.37,.205);g.add(eye)}
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.045,8,7),skinMat);nose.position.set(0,2.29,.22);nose.scale.set(.7,.8,.8);g.add(nose);
 const legs=[],arms=[];
 for(const x of [-.19,.19]){
  const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.38,4,8),pantsMat);thigh.position.set(x,.91,0);thigh.castShadow=true;g.add(thigh);legs.push(thigh);
  const shoe=new THREE.Mesh(new THREE.BoxGeometry(.25,.13,.42),shoeMat);shoe.position.set(x,.13,.09);g.add(shoe);
 }
 for(const x of [-.43,.43]){
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.39,4,8),shirtMat);upper.position.set(x,1.58,0);upper.rotation.z=x<0?-.1:.1;upper.castShadow=true;g.add(upper);arms.push(upper);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.085,9,7),skinMat);hand.position.set(x*1.12,1.08,.015);g.add(hand);
 }
 // Waist belt and jacket seam details.
 const belt=new THREE.Mesh(new THREE.BoxGeometry(.62,.08,.34),darkPaintForPerson);belt.position.y=1.19;g.add(belt);
 return {group:g,legs,arms};
}
const darkPaintForPerson=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.8});
const player=makePerson(0x24272c,0x252b35,0x9a7054);
player.group.position.set(0,0,0);scene.add(player.group);
const npcs=[];
function addNPC(name,x,z,shirt,pants,gang,hostile=false){
 const p=makePerson(shirt,pants);p.group.position.set(x,0,z);scene.add(p.group);
 npcs.push({name,x,z,group:p.group,gang,hostile,phase:Math.random()*6});
}
addNPC('DRE',-8,69,0x9a9b8b,0x20242a,'Eastside',false);
const gangDefs=[
 {name:'EASTSIDE KINGS',color:0x9a9b8b,shirt:0x777d6b,points:[[-34,8],[-39,12],[-29,18],[-43,4],[-35,22],[-47,15]]},
 {name:'RED SERPENTS',color:0x9c3730,shirt:0x7d2825,points:[[42,-14],[48,-19],[35,-20],[54,-11],[39,-27],[60,-18],[31,-12]]},
 {name:'IRON SAINTS',color:0x777b82,shirt:0x454b53,points:[[-78,48],[-72,53],[-84,44],[-67,46],[-80,59],[-60,52]]},
 {name:'GARDEN BOYS',color:0x527b58,shirt:0x365c43,points:[[76,54],[68,61],[83,47],[61,55],[77,66],[89,58]]}
];
gangDefs.forEach((gang,gi)=>gang.points.forEach((p,i)=>addNPC(`${gang.name} ${i+1}`,p[0],p[1],gang.shirt,0x22262c,gang.name,gi===1)));

// Story state.
const missions=[
 {title:'A CITY OF STRANGERS',text:'Find DRE at the basketball court. He has information about your brother.',target:new THREE.Vector3(-8,0,69),done:false},
 {title:'OLD FAVOURS',text:'Speak to Dre. Ask him what happened the night Malik disappeared.',target:new THREE.Vector3(-8,0,69),done:false},
 {title:'THE RED WARNING',text:'Reach the East Market. The Red Serpents have been asking about you.',target:new THREE.Vector3(43,0,-17),done:false},
 {title:'PROVE YOURSELF',text:'Find the Eastside Kings lookout and earn their trust.',target:new THREE.Vector3(-37,0,15),done:false},
 {title:'THE CITY REMEMBERS',text:'You have a name in this city now. Your next move is yours.',target:new THREE.Vector3(0,0,0),done:false}
];
let missionIndex=0, cash=2500, heat=0, health=100, stamina=100;
let paused=false, gameStarted=false, interactNear=null;
const targetMarker=new THREE.Mesh(new THREE.TorusGeometry(1.15,.12,8,24),new THREE.MeshBasicMaterial({color:0xe2b75d}));
targetMarker.rotation.x=Math.PI/2;targetMarker.position.y=.18;scene.add(targetMarker);
function setMission(){const m=missions[missionIndex];$('mission-title').textContent=m.title;$('mission-text').textContent=m.text;targetMarker.position.set(m.target.x,.2,m.target.z)}
setMission();

function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function completeMission(){
 if(missionIndex===0){missionIndex=1;toast('DRE: “You came back. We need to talk.”')}
 else if(missionIndex===1){missionIndex=2;cash+=1500;toast('NEW LEAD FOUND  ·  +₦1,500')}
 else if(missionIndex===2){missionIndex=3;heat=Math.min(5,heat+1);toast('The Serpents know your face now.')}
 else if(missionIndex===3){missionIndex=4;cash+=3000;toast('EASTSIDE RESPECT +  ·  +₦3,000')}
 else {toast('Chapter One complete. The city is only getting started.')}
 setMission();$('cash').textContent='₦ '+cash.toLocaleString('en-NG');
}
function interact(){
 if(interactNear==='DRE'&&missionIndex<=1){completeMission();return}
 if(interactNear){toast('You approached '+interactNear+'.');return}
 const d=player.group.position.distanceTo(missions[missionIndex].target);
 if(d<5){completeMission();return}
 toast('Nothing to interact with nearby.');
}

// Controls: keyboard + touch joystick.
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape')togglePause();if(e.code==='KeyE')interact()});
addEventListener('keyup',e=>keys[e.code]=false);
function togglePause(){if(!gameStarted)return;paused=!paused;$('pause-menu').classList.toggle('hidden',!paused)}
$('resume-btn').onclick=()=>{paused=false;$('pause-menu').classList.add('hidden')};
$('restart-btn').onclick=()=>{try{localStorage.removeItem('afterlife_save_v1')}catch(e){};location.reload()};
$('interact-btn').onclick=interact;
let running=false,jumpQueued=false;
$('run-btn').addEventListener('touchstart',e=>{e.preventDefault();running=true});$('run-btn').addEventListener('touchend',()=>running=false);
$('run-btn').addEventListener('mousedown',()=>running=true);$('run-btn').addEventListener('mouseup',()=>running=false);
$('jump-btn').onclick=()=>{jumpQueued=true};
const stickArea=$('stick-area'),stick=$('stick');let joy={x:0,y:0},stickPointer=null;
stickArea.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);moveStick(e)});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)moveStick(e)});
function moveStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=35;if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
function resetStick(){joy={x:0,y:0};stick.style.transform='translate(0,0)';stickPointer=null}
stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);

let velocityY=0,grounded=true,walkTime=0;
const clock=new THREE.Clock();
const cameraOffset=new THREE.Vector3(0,6.2,10.5);
let cameraYaw=0, cameraPitch=.22, dragging=false,lastX=0;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX}});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(dragging){cameraYaw-=(e.clientX-lastX)*.004;lastX=e.clientX}});
function updatePlayer(dt){
 let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
 let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
 const mag=Math.hypot(forward,side);if(mag>1){forward/=mag;side/=mag}
 const isRun=running||keys.ShiftLeft||keys.ShiftRight;
 const speed=isRun&&stamina>0?9:5.2;
 if(mag>.08){
  const angle=cameraYaw;
  const dx=(Math.sin(angle)*forward+Math.cos(angle)*side);
  const dz=(Math.cos(angle)*forward-Math.sin(angle)*side);
  player.group.position.x+=dx*speed*dt;player.group.position.z+=dz*speed*dt;
  player.group.rotation.y=Math.atan2(dx,dz);
  walkTime+=dt*(isRun?13:8);
  player.legs[0].rotation.x=Math.sin(walkTime)*.55;player.legs[1].rotation.x=-Math.sin(walkTime)*.55;player.arms[0].rotation.x=-Math.sin(walkTime)*.38;player.arms[1].rotation.x=Math.sin(walkTime)*.38;
  if(isRun)stamina=Math.max(0,stamina-22*dt);
 }else{player.legs.forEach(l=>l.rotation.x*=.8);player.arms.forEach(a=>a.rotation.x*=.8);stamina=Math.min(100,stamina+12*dt)}
 if((jumpQueued||keys.Space)&&grounded){velocityY=7;grounded=false}jumpQueued=false;
 velocityY-=18*dt;player.group.position.y+=velocityY*dt;
 if(player.group.position.y<=0){player.group.position.y=0;velocityY=0;grounded=true}
 player.group.position.x=THREE.MathUtils.clamp(player.group.position.x,-118,118);
 player.group.position.z=THREE.MathUtils.clamp(player.group.position.z,-118,118);
}
function updateNPCs(t){
 interactNear=null;let closest=4;
 for(const n of npcs){
  if(n.name==='DRE')continue;
  n.group.rotation.y=Math.sin(t*.4+n.phase)*.12;
  const d=player.group.position.distanceTo(n.group.position);
  if(d<closest){closest=d;interactNear=n.name}
 }
 const dre=npcs[0],d=player.group.position.distanceTo(dre.group.position);
 if(d<4){interactNear='DRE';$('interaction').style.display='block';$('interaction').textContent='TAP ACT  ·  SPEAK TO DRE'}
 else if(closest<4){$('interaction').style.display='block';$('interaction').textContent='TAP ACT  ·  '+interactNear}
 else $('interaction').style.display='none';
}
function updateCamera(dt){
 const p=player.group.position;
 const desired=new THREE.Vector3(p.x+Math.sin(cameraYaw)*cameraOffset.z,p.y+cameraOffset.y,p.z+Math.cos(cameraYaw)*cameraOffset.z);
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(p.x,p.y+1.45,p.z);
}
function updateHUD(){
 $('health-bar').style.width=health+'%';$('stamina-bar').style.width=stamina+'%';
 $('heat').textContent='★'.repeat(heat)+'☆'.repeat(5-heat);
 const m=missions[missionIndex],dist=Math.round(player.group.position.distanceTo(m.target));
 $('mission-distance').textContent='OBJECTIVE: '+dist+' M';
 const p=player.group.position;
 $('location').textContent=p.z>35?'EASTSIDE — OLD QUARTER':p.x>25?'EAST MARKET':p.x< -50?'IRON DISTRICT':'DOWNTOWN';
}

// AFTERLIFE GAMEPLAY EXPANSION — vehicle handling, combat, recruitment, persistence.
let activeCar=null, carVelocity=0, recruited=0, kills=0, attackCooldown=0, saveClock=0;
const recruitedByGang={};
const saveKey='afterlife_save_v1';
try{const saved=JSON.parse(localStorage.getItem(saveKey)||'null');if(saved){cash=saved.cash??cash;health=saved.health??health;recruited=saved.recruited??0;missionIndex=Math.min(saved.missionIndex??missionIndex,missions.length-1);$('cash').textContent='₦ '+cash.toLocaleString('en-NG');setMission();}}catch(e){}
function saveGame(){try{localStorage.setItem(saveKey,JSON.stringify({cash,health,recruited,missionIndex}));}catch(e){}}
function addActionButton(id,label){if($(id))return;const b=document.createElement('button');b.id=id;b.className='control-btn';b.textContent=label;$('touch-controls').querySelector('.right-controls').appendChild(b);return b;}
const attackButton=addActionButton('attack-btn','HIT');
const vehicleButton=addActionButton('vehicle-btn','DRIVE');
function nearestCar(){let best=null,dist=5;for(const c of parkedCars){const d=player.group.position.distanceTo(c.position);if(d<dist){dist=d;best=c}}return best;}
function toggleVehicle(){if(activeCar){activeCar=null;player.group.visible=true;toast('You left the vehicle.');return;}const c=nearestCar();if(!c){toast('Move closer to a vehicle.');return;}activeCar=c;player.group.visible=false;toast('Vehicle acquired — use movement controls to drive.');}
function attack(){if(attackCooldown>0||activeCar)return;attackCooldown=.55;let target=null,best=3.2;for(const n of npcs){if(!n.hostile)continue;const d=player.group.position.distanceTo(n.group.position);if(d<best){best=d;target=n;}}if(target){scene.remove(target.group);npcs.splice(npcs.indexOf(target),1);cash+=100;kills++;heat=Math.min(5,heat+1);$('cash').textContent='₦ '+cash.toLocaleString('en-NG');toast('RIVAL DOWN  ·  +₦100  ·  HEAT INCREASED');saveGame();}else toast('No rival in reach.');}
attackButton.onclick=attack;vehicleButton.onclick=toggleVehicle;
addEventListener('keydown',e=>{if(e.code==='KeyF')toggleVehicle();if(e.code==='KeyQ')attack()});
const originalInteract=interact;
interact=function(){if(activeCar){toggleVehicle();return;}if(interactNear&&interactNear!=='DRE'&&missionIndex>=3){const n=npcs.find(v=>v.name===interactNear);if(n&&!n.hostile){npcs.splice(npcs.indexOf(n),1);scene.remove(n.group);recruited++;recruitedByGang[n.gang]=(recruitedByGang[n.gang]||0)+1;toast('CREW MEMBER RECRUITED  ·  '+n.gang);saveGame();return;}}originalInteract();saveGame();};
const baseUpdatePlayer=updatePlayer;
updatePlayer=function(dt){if(activeCar){const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;const steer=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;carVelocity=THREE.MathUtils.damp(carVelocity,forward*17,2.5,dt);activeCar.rotation.y-=steer*dt*(.8+Math.abs(carVelocity)*.035);activeCar.position.x+=Math.sin(activeCar.rotation.y+Math.PI/2)*carVelocity*dt;activeCar.position.z+=Math.cos(activeCar.rotation.y+Math.PI/2)*carVelocity*dt;activeCar.position.x=THREE.MathUtils.clamp(activeCar.position.x,-118,118);activeCar.position.z=THREE.MathUtils.clamp(activeCar.position.z,-118,118);player.group.position.copy(activeCar.position);player.group.position.y=0;stamina=Math.min(100,stamina+15*dt);return;}baseUpdatePlayer(dt);};
const baseUpdateNPCs=updateNPCs;
updateNPCs=function(t){baseUpdateNPCs(t);for(const n of npcs){if(!n.hostile)continue;const d=player.group.position.distanceTo(n.group.position);if(d<13&&d>2.4){const dir=player.group.position.clone().sub(n.group.position).normalize();n.group.position.addScaledVector(dir,.025);n.group.rotation.y=Math.atan2(dir.x,dir.z);}if(d<2.5&&Math.random()<.018){health=Math.max(0,health-5);$('health-bar').style.width=health+'%';if(health<=0){health=55;player.group.position.set(0,0,0);cash=Math.max(0,cash-250);toast('YOU WERE TAKEN OUT — RESPAWNED  ·  -₦250');saveGame();}}}};
const baseCompleteMission=completeMission;
completeMission=function(){baseCompleteMission();saveGame();if(missionIndex===4){toast('CHAPTER ONE COMPLETE — GREYHAVEN IS OPEN');}};
// Populate the four territories with a full roster (up to 25 members per crew).
gangDefs.forEach((gang,gi)=>{for(let i=gang.points.length;i<25;i++){const a=i*2.399+gi*1.4,r=10+(i%5)*2.8,cx=[-38,45,-76,76][gi],cz=[15,-18,49,57][gi];addNPC(`${gang.name} ${i+1}`,cx+Math.cos(a)*r,cz+Math.sin(a)*r,gang.shirt,0x22262c,gang.name,gi===1);}});
// Decorative district lighting and a cinematic sunset sky.
scene.background=new THREE.Color(0x8d9290);scene.fog.color.set(0x8d9290);
for(const [x,z] of [[-60,-40],[60,-40],[-60,40],[60,40],[0,90],[0,-90]]){const glow=new THREE.PointLight(0xffc77c,.55,28);glow.position.set(x,5,z);scene.add(glow);}

// RELEASE POLISH: procedural city assets, moving traffic, lighting cycle, sound and world boundaries.
// Everything below is generated locally by Three.js; no external model downloads are required.
const proceduralCanvas=document.createElement('canvas');proceduralCanvas.width=256;proceduralCanvas.height=256;
const pctx=proceduralCanvas.getContext('2d');
pctx.fillStyle='#77766a';pctx.fillRect(0,0,256,256);
for(let i=0;i<1800;i++){const v=80+Math.random()*80;pctx.fillStyle=`rgba(${v},${v},${v-8},${Math.random()*.18})`;pctx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random()*3)}
const asphaltTex=new THREE.CanvasTexture(proceduralCanvas);asphaltTex.wrapS=asphaltTex.wrapT=THREE.RepeatWrapping;asphaltTex.repeat.set(5,5);asphaltTex.colorSpace=THREE.SRGBColorSpace;
// Add roof equipment, shopfronts, balconies and street-side details to the existing blockout.
for(const b of buildings){
 const roofY=b.h+.42;
 box(b.x-b.w*.25,roofY+.45,b.z,2.2,.9,1.8,mats.dark,false);
 box(b.x+b.w*.22,roofY+.2,b.z+b.d*.2,1.4,.4,1.2,mats.concrete,false);
 for(let sx of [-1,1]){
  box(b.x+sx*(b.w/2-.25),2.3,b.z-b.d/2-.28,.18,2.7,.18,mats.dark,false);
  box(b.x+sx*(b.w/2-.25),3.7,b.z-b.d/2-.28,.18,.12,.18,mats.gold,false);
 }
}
// Neon-free painted shop signs and a large district billboard.
const signMat=mat(0x25292b);const signAccent=mat(0xb88d4b);
for(const [x,z,label] of [[-24,-35,'GREYHAVEN MARKET'],[24,5,'AUTO / REPAIRS'],[68,-35,'EAST MARKET'],[-69,5,'IRON WORKS']]){
 box(x,3.1,z,9,.9,.28,signMat,false);box(x,3.1,z-.17,8.65,.08,.04,signAccent,false);
}
// Utility poles and overhead cables.
for(let z=-90;z<=90;z+=30){cylinder(-96,5,z,.12,10,mats.dark,7);cylinder(96,5,z,.12,10,mats.dark,7);box(-96,9.8,z,2.8,.14,.14,mats.dark,false);box(96,9.8,z,2.8,.14,.14,mats.dark,false);}
// Street lamps with warm pools of light.
for(let z=-90;z<=90;z+=30)for(let x of [-86,-42,42,86]){
 cylinder(x,3.2,z,.09,6.4,mats.dark,8);box(x+.65,6.3,z,.9,.12,.28,mats.gold,false);
 const lamp=new THREE.PointLight(0xffc985,.45,17);lamp.position.set(x+.65,6,z);scene.add(lamp);
}
// More believable street dressing: bins, benches, barriers and market stalls.
for(let i=0;i<18;i++){
 const x=-88+(i*29)%176,z=-88+(i*47)%176;
 if(Math.abs(x%45)<10||Math.abs(z%40)<9)continue;
 box(x,.65,z,1.05,1.3,.9,mat(i%2?0x3e514a:0x45484a),true);
 if(i%3===0){box(x+2,.55,z,2.2,.12,.65,mats.dark);for(let dx of [-.8,.8])box(x+dx,.27,z,.12,.55,.55,mats.dark);}
}
// Distant skyline silhouettes give the city a visible horizon.
for(let i=0;i<34;i++){
 const x=-125+(i*37)%250,z=-124+(i*53)%248;
 if(Math.abs(x)<105&&Math.abs(z)<105)continue;
 const h=12+(i*17)%28,w=7+(i%4)*3;
 box(x,h/2,z,w,h,w,mat([0x4d5150,0x5b554c,0x484b4b][i%3]),false);
}
// Moving traffic on the main avenues. Traffic is cosmetic and avoids the player.
const traffic=[];
for(let i=0;i<8;i++){
 const car=makeCar(-112+i*29,(i%2?40:-40),i%2?Math.PI/2:-Math.PI/2);
 car.scale.setScalar(.82);traffic.push({car,speed:(i%2?1:-1)*(5+(i%3)*2),axis:'x'});
}
// A simple day/night lighting cycle with a warm sunset palette.
let worldTime=0.32;
const ambientBase=2.0;
const cycleLabel=document.createElement('div');cycleLabel.className='cycle-label';cycleLabel.textContent='GREYHAVEN · EVENING';shell.appendChild(cycleLabel);
function updateWorld(dt){
 worldTime=(worldTime+dt*.00042)%1;
 const daylight=Math.max(0,Math.sin(worldTime*Math.PI*2-Math.PI/2));
 const dusk=1-Math.abs(daylight);
 sun.intensity=.35+daylight*2.15;
 scene.background.setHSL(.58,.12,.13+daylight*.43);
 scene.fog.color.copy(scene.background);
 scene.fog.near=55;scene.fog.far=daylight>0.25?260:175;
 cycleLabel.textContent=daylight>.55?'GREYHAVEN · DAYTIME':daylight>.18?'GREYHAVEN · SUNSET':'GREYHAVEN · NIGHTFALL';
 for(const item of traffic){item.car.position.x+=item.speed*dt;if(item.car.position.x>125)item.car.position.x=-125;if(item.car.position.x< -125)item.car.position.x=125;}
}
// Lightweight synthesized ambience; starts only after a user gesture.
let audioCtx=null,ambienceOn=false;
function startAmbience(){if(ambienceOn)return;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();osc.type='triangle';osc.frequency.value=54;filter.type='lowpass';filter.frequency.value=110;gain.gain.value=.018;osc.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);osc.start();ambienceOn=true;}catch(e){}}
addEventListener('pointerdown',startAmbience,{once:true});
// Touch users can rotate the camera by dragging the right half of the screen.
let touchLook=null;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.clientX>innerWidth*.42)touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointermove',e=>{if(touchLook&&e.pointerId===touchLook.id){cameraYaw-=(e.clientX-touchLook.x)*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-touchLook.y)*.002,-.05,.65);touchLook.x=e.clientX;touchLook.y=e.clientY;}});
canvas.addEventListener('pointerup',e=>{if(touchLook&&e.pointerId===touchLook.id)touchLook=null;});
const oldUpdateCamera=updateCamera;
updateCamera=function(dt){oldUpdateCamera(dt);const p=player.group.position;camera.position.y+=cameraPitch*2.5;camera.lookAt(p.x,p.y+1.45,p.z);};
const oldAnimateLoop=animate;

// Keep player aligned to the active vehicle and persist progress periodically.
const oldAnimate=animate;

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(!paused&&gameStarted){attackCooldown=Math.max(0,attackCooldown-dt);updateWorld(dt);updatePlayer(dt);updateNPCs(t);updateCamera(dt);updateHUD();targetMarker.rotation.z+=dt*.8;saveClock+=dt;if(saveClock>12){saveClock=0;saveGame();}}
 renderer.render(scene,camera);
}

// HIGH-DETAIL VISUAL PASS — procedural facade materials, architectural trim,
// richer vehicle surfaces, road markings, rooftop equipment and foliage.
// Textures are generated locally so the project remains self-contained.
function makeFacadeTexture(kind,seed){
 const c=document.createElement('canvas');c.width=512;c.height=512;const q=c.getContext('2d');
 const palettes=kind===0?['#6f5145','#8c6858','#5b4037']:kind===1?['#a18a70','#b8a184','#89745f']:['#62696b','#7b8280','#50585a'];
 q.fillStyle=palettes[seed%3];q.fillRect(0,0,512,512);
 for(let i=0;i<4200;i++){const v=Math.random()*30;q.fillStyle=`rgba(20,18,16,${Math.random()*.12})`;q.fillRect(Math.random()*512,Math.random()*512,1+v/8,1+v/10)}
 // Repeating window bays with dark glass, metal frames and subtle reflections.
 for(let y=24;y<500;y+=82){for(let x=18;x<500;x+=78){
  q.fillStyle='#252e32';q.fillRect(x,y,49,48);q.fillStyle='#40535a';q.fillRect(x+4,y+4,41,40);
  q.fillStyle='rgba(190,211,216,.24)';q.fillRect(x+7,y+5,3,36);q.fillRect(x+25,y+5,2,36);
  q.fillStyle='#b6a48b';q.fillRect(x-3,y-4,55,4);q.fillRect(x-3,y+48,55,5);
 }}
 // weathering streaks and facade joints
 q.strokeStyle='rgba(25,22,18,.18)';q.lineWidth=2;for(let x=0;x<512;x+=64){q.beginPath();q.moveTo(x,0);q.lineTo(x,512);q.stroke()}
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
}
const facadeMats=[0,1,2].map((k)=>new THREE.MeshStandardMaterial({map:makeFacadeTexture(k,k),roughness:.88}));
const concreteDetail=mat(0x777b78), trimMat=mat(0x393c3b), metalMat=new THREE.MeshStandardMaterial({color:0x687176,metalness:.72,roughness:.38});
const warmGlass=new THREE.MeshStandardMaterial({color:0x536a70,metalness:.35,roughness:.2,emissive:0x18262a,emissiveIntensity:.22});
for(let bi=0;bi<buildings.length;bi++){
 const b=buildings[bi];b.mesh.material=facadeMats[bi%3];
 // Floor bands, corner columns and individual shopfront glazing.
 for(let y=3.1;y<b.h-1;y+=2.8){box(b.x,y,b.z-b.d/2-.12,b.w-.5,.09,.12,trimMat,false)}
 for(const sx of [-1,1]){box(b.x+sx*(b.w/2-.22),b.h/2,b.z-b.d/2-.14,.22,b.h,.2,concreteDetail,false)}
 box(b.x,b.h*.19,b.z-b.d/2-.29,b.w*.78,1.15,.16,warmGlass,false);
 box(b.x,b.h*.19+.62,b.z-b.d/2-.39,b.w*.8,.12,.12,metalMat,false);
 // AC compressors and rooftop water tanks.
 for(let ax=-1;ax<=1;ax+=2){const ac=box(b.x+ax*(b.w*.28),Math.min(b.h-2,5.2),b.z-b.d/2-.24,1.0,.62,.55,metalMat,false);box(ac.position.x,ac.position.y,ac.position.z-.3,.72,.32,.04,trimMat,false)}
 const tank=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,1.8,12),metalMat);tank.position.set(b.x+b.w*.25,b.h+.95,b.z+b.d*.2);tank.castShadow=true;scene.add(tank);
 // rooftop parapet
 for(const side of [-1,1])box(b.x+side*(b.w/2),b.h+.45,b.z,b.d,.65,.22,concreteDetail,false).rotation.y=Math.PI/2;
}
// More convincing road surface: asphalt grain, lane paint, stop lines and crosswalks.
const roadCanvas=document.createElement('canvas');roadCanvas.width=512;roadCanvas.height=512;const rc=roadCanvas.getContext('2d');
rc.fillStyle='#292b2d';rc.fillRect(0,0,512,512);for(let i=0;i<14000;i++){const a=Math.random()*.13;rc.fillStyle=`rgba(210,210,205,${a})`;rc.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*2,1+Math.random()*2)}
const roadTex=new THREE.CanvasTexture(roadCanvas);roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;roadTex.repeat.set(8,4);roadTex.colorSpace=THREE.SRGBColorSpace;
for(let z=-100;z<=100;z+=40){const asphalt=new THREE.Mesh(new THREE.PlaneGeometry(250,13),new THREE.MeshStandardMaterial({map:roadTex,roughness:1}));asphalt.rotation.x=-Math.PI/2;asphalt.position.set(0,.045,z);scene.add(asphalt);
 for(let x=-115;x<115;x+=18){box(x,.115,z-5.8,5,.018,.12,mats.white,false);box(x,.115,z+5.8,5,.018,.12,mats.white,false)}
 // crosswalk bars near intersections
 for(let k=-4;k<=4;k++){box(k*1.15,.13,z+6.5,.62,.025,2.1,mat(0xd5d1c7),false)}
}
// Detailed parked vehicle trim: windshields, grille, lamps, bumpers, mirrors and wheels.
function detailCar(g){
 const front=new THREE.Mesh(new THREE.BoxGeometry(1.15,.34,.045),new THREE.MeshStandardMaterial({color:0x172126,metalness:.3,roughness:.28}));front.position.set(2.12,.95,0);g.add(front);
 for(const z of [-.72,.72]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.16,.25,.08),new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0x9b6c2b,emissiveIntensity:.35}));lamp.position.set(2.2,1.05,z);g.add(lamp);const tail=new THREE.Mesh(new THREE.BoxGeometry(.12,.22,.08),mat(0x9d2721));tail.position.set(-2.2,.98,z);g.add(tail)}
 for(const x of [-1.45,1.45]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(.12,.18,2.15),metalMat);bumper.position.set(x,.48,0);g.add(bumper)}
 const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.25,.62,.035),warmGlass);windshield.position.set(.91,1.83,0);g.add(windshield);
 const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.0,.58,.035),warmGlass);rearGlass.position.set(-1.28,1.83,0);g.add(rearGlass);
 for(const z of [-1.07,1.07]){const mirror=new THREE.Mesh(new THREE.BoxGeometry(.22,.14,.18),metalMat);mirror.position.set(.75,1.52,z);g.add(mirror)}
 // wheel hubs
 for(const x of [-1.45,1.45])for(const z of [-1.09,1.09]){const hub=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.29,12),metalMat);hub.rotation.x=Math.PI/2;hub.position.set(x,.48,z*1.01);g.add(hub)}
}
parkedCars.forEach(detailCar);
// More organic trees: layered crowns, visible trunks and low shrubs.
const leafMats=[mat(0x263f30),mat(0x34523a),mat(0x405c3d)];
for(let i=0;i<42;i++){const x=-112+(i*47)%224,z=-112+(i*71)%224;if(Math.abs(x)<86&&Math.abs(z)<86)continue;
 cylinder(x,2.1,z,.28,4.2,mat(0x594633),7);
 for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.65-j*.18,1),leafMats[(i+j)%3]);crown.position.set(x+(j-1)*.45,4.2+j*.55,z+(j%2)*.3);crown.scale.set(1.05,1.0,.95);crown.castShadow=true;scene.add(crown)}
}
// Rooftop antennae, fire escapes and balcony rails add scale and silhouette detail.
for(const b of buildings){
 for(let floor=4;floor<b.h-2;floor+=5){
  const balconyZ=b.z-b.d/2-.48;box(b.x,floor,balconyZ,b.w*.56,.09,.9,metalMat,false);
  for(let xx=-b.w*.28;xx<=b.w*.28;xx+=1.15)box(b.x+xx,floor+.48,balconyZ-.35,.055,.9,.055,metalMat,false);
 }
 cylinder(b.x-b.w*.32,b.h+2.3,b.z+b.d*.28,.045,4.6,metalMat,6);
}
// Improve camera rendering on capable devices while retaining a mobile-safe profile.
renderer.toneMappingExposure=1.18;
sun.shadow.bias=-.00015;sun.shadow.normalBias=.025;

// ART DIRECTION PASS: physically-based materials, cinematic sky and richer street dressing.
renderer.physicallyCorrectLights=true;
renderer.toneMappingExposure=1.12;
scene.environmentIntensity=0.7;
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(420,32,18),new THREE.MeshBasicMaterial({color:0x697b87,side:THREE.BackSide}));scene.add(skyDome);
// Rooftop satellite dishes, water tanks, vents and fire-escape ladders.
for(let i=0;i<buildings.length;i++){
 const b=buildings[i], y=b.h+.62;
 const dish=new THREE.Mesh(new THREE.SphereGeometry(.8,14,8,0,Math.PI,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x747b7d,metalness:.65,roughness:.42,side:THREE.DoubleSide}));dish.position.set(b.x-b.w*.28,y+.35,b.z+b.d*.22);dish.rotation.x=-.3;scene.add(dish);
 const vent=box(b.x+b.w*.32,y+.22,b.z-b.d*.2,1.2,.44,.8,metalMat,false);
 for(let k=0;k<4;k++)box(vent.position.x-.42+k*.28,y+.48,vent.position.z,.045,.05,.72,trimMat,false);
}
// Street-level bollards, hydrants, road drains and concrete planters.
for(let i=0;i<36;i++){
 const x=-96+(i*31)%192,z=-96+(i*43)%192;
 if(Math.abs(x%45)<10||Math.abs(z%40)<9)continue;
 cylinder(x,.42,z,.12,.84,metalMat,10);
 if(i%3===0){const planter=box(x+1,.3,z,2.1,.6,1.2,concreteDetail,false);const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),leafMats[i%3]);shrub.position.set(x+1,.95,z);scene.add(shrub)}
}
// Additional facade variation: awnings, balcony doors and window AC grilles.
for(let i=0;i<buildings.length;i++){
 const b=buildings[i];
 const awning=new THREE.Mesh(new THREE.BoxGeometry(Math.max(4,b.w*.68),.16,.95),new THREE.MeshStandardMaterial({color:i%2?0x8a3029:0x9a794a,roughness:.86}));awning.position.set(b.x,3.25,b.z-b.d/2-.7);scene.add(awning);
 for(let j=0;j<3;j++){const slat=box(b.x-b.w*.2+j*b.w*.2,2.1,b.z-b.d/2-.38,.07,1.7,.06,metalMat,false);}
}
camera.position.set(0,7,12);camera.lookAt(0,1,0);
animate();

function startGame(){boot.classList.add('hidden');shell.classList.remove('hidden');gameStarted=true;toast('Chapter 1: The city of strangers');}
setTimeout(startGame,2600);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
