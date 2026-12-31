const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const $=s=>document.querySelector(s);let W=0,H=0,scale=1,state='title',last=0,elapsed=0,toastTimer=0,cleaned=0;
const mapW=31,mapH=23,tile=64,worldW=mapW*tile,worldH=mapH*tile;
const player={x:tile*3,y:tile*3,r:13,dir:0};
let walls=[],spills=[],exit={x:tile*27.5,y:tile*19.5},keys={};
function build(){walls=[];for(let x=0;x<mapW;x++){walls.push([x,0],[x,mapH-1])}for(let y=1;y<mapH-1;y++)walls.push([0,y],[mapW-1,y]);
 // Partition the floor into odd, connected office bays with gaps for doorways.
 for(let y=1;y<mapH-1;y++){if(y!==4&&y!==13&&y!==19)walls.push([10,y]);if(y!==6&&y!==11&&y!==18)walls.push([20,y])}
 for(let x=1;x<mapW-1;x++){if(x!==4&&x!==15&&x!==26)walls.push([x,8]);if(x!==7&&x!==17&&x!==24)walls.push([x,15])}
 // A few partitions end early, creating the familiar repeating maze rhythm.
 [[5,4],[6,4],[7,4],[24,5],[25,5],[26,5],[13,19],[14,19],[15,19],[3,11],[4,11],[5,11],[25,12],[26,12],[27,12]].forEach(p=>walls.push(p));
 spills=[{x:tile*6.5,y:tile*3.5,done:false},{x:tile*16.5,y:tile*5.5,done:false},{x:tile*26.5,y:tile*9.5,done:false},{x:tile*5.5,y:tile*18.5,done:false},{x:tile*15.5,y:tile*12.5,done:false}];}
function resize(){let dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';scale=dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();build();
function start(){state='tutorial';$('#title').classList.add('hidden');$('#tutorial').classList.remove('hidden')}
$('#start').onclick=start;$('#begin').onclick=()=>{state='playing';$('#tutorial').classList.add('hidden');$('#hud').classList.remove('hidden');last=performance.now();announce('Find and clean all five spills.')};
$('#resume').onclick=()=>{state='playing';$('#pause').classList.add('hidden');last=performance.now()};$('#restart').onclick=()=>{reset();$('#pause').classList.add('hidden')};$('#again').onclick=()=>{reset();$('#ending').classList.add('hidden');$('#title').classList.remove('hidden');state='title'};
function reset(){player.x=tile*3;player.y=tile*3;elapsed=0;cleaned=0;spills.forEach(s=>s.done=false);$('#hud').classList.add('hidden');$('#hint').classList.add('hidden');$('#toast').classList.add('hidden');$('#progress').style.width='0';$('#count').textContent='0';$('#task').textContent='Clean the spills';}
addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='escape'&&state==='playing'){state='paused';$('#pause').classList.remove('hidden')}else if(k==='escape'&&state==='paused')$('#resume').click();if(k==='e'&&state==='playing')mop()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function blocked(x,y){let gx=Math.floor(x/tile),gy=Math.floor(y/tile);return walls.some(([a,b])=>a===gx&&b===gy)}
function move(dt){let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(!dx&&!dy)return;let n=Math.hypot(dx,dy);dx/=n;dy/=n;player.dir=Math.atan2(dy,dx);let speed=keys.shift?220:140,step=speed*dt;let nx=player.x+dx*step,ny=player.y+dy*step;if(!blocked(nx+dx*player.r,player.y)&&!blocked(nx-dx*player.r,player.y))player.x=nx;if(!blocked(player.x,ny+dy*player.r)&&!blocked(player.x,ny-dy*player.r))player.y=ny}
function nearestSpill(){let nearest=null,dist=Infinity;for(const s of spills)if(!s.done){let d=Math.hypot(player.x-s.x,player.y-s.y);if(d<dist){dist=d;nearest=s}}return dist<70?nearest:null}
function mop(){let s=nearestSpill();if(s){s.done=true;cleaned++;$('#count').textContent=cleaned;$('#progress').style.width=(cleaned/5*100)+'%';if(cleaned===5){$('#task').textContent='Find the exit';announce('All clean. Now find the exit.');}else announce(['Nice. Keep moving.','One less mess.','The lights just flickered.','Almost there.'][cleaned%4])}else announce('Get closer to a spill first.')}
function announce(t){$('#toast').textContent=t;$('#toast').classList.remove('hidden');toastTimer=2}
function end(win){state='ending';$('#hud').classList.add('hidden');$('#ending').classList.remove('hidden');$('#end-kicker').textContent=win?'SHIFT COMPLETE':'SHIFT OVER';$('#end-title').textContent=win?'You made it.':'The lights went out.';$('#end-copy').textContent=win?'Clock out. Don’t look back.':'You ran out of time before finding the way out.'}
function draw(time){ctx.clearRect(0,0,W,H);let camX=Math.max(0,Math.min(worldW-W,player.x-W/2)),camY=Math.max(0,Math.min(worldH-H,player.y-H/2));ctx.save();ctx.translate(-camX,-camY);ctx.fillStyle='#b9b48d';ctx.fillRect(0,0,worldW,worldH);
 // stained carpet tiles
 for(let y=0;y<mapH;y++)for(let x=0;x<mapW;x++){let v=(x*13+y*7)%5;ctx.fillStyle=['#b8b38a','#bcb68e','#b4af86','#c0ba91','#b7b18a'][v];ctx.fillRect(x*tile,y*tile,tile,tile);ctx.strokeStyle='rgba(69,67,48,.13)';ctx.lineWidth=1;ctx.strokeRect(x*tile,y*tile,tile,tile);if((x*3+y*11)%17===0){ctx.fillStyle='rgba(75,72,51,.09)';ctx.fillRect(x*tile+8,y*tile+22,34,2)}}
 // office walls and fluorescent panels
 for(const [x,y] of walls){let X=x*tile,Y=y*tile;ctx.fillStyle='#4a4b39';ctx.fillRect(X,Y,tile,tile);ctx.fillStyle='#555643';ctx.fillRect(X+3,Y+3,tile-6,tile-6);ctx.fillStyle='#77765c';ctx.fillRect(X+5,Y+5,tile-10,7);ctx.fillStyle='rgba(13,15,12,.2)';ctx.fillRect(X+tile-6,Y+9,4,tile-15)}
 for(let y=2;y<mapH-1;y+=4)for(let x=2;x<mapW-1;x+=5){ctx.fillStyle='rgba(244,243,201,.45)';ctx.fillRect(x*tile+18,y*tile+14,28,5)}
 // spills
 for(const s of spills)if(!s.done){let pulse=.8+Math.sin(time/240+s.x)*.13;ctx.save();ctx.translate(s.x,s.y);ctx.scale(pulse,1);ctx.fillStyle='rgba(66,75,46,.76)';ctx.beginPath();ctx.ellipse(0,0,20,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(182,192,126,.65)';ctx.beginPath();ctx.ellipse(-4,-2,8,4,-.3,0,Math.PI*2);ctx.fill();ctx.restore()}
 if(cleaned===5){ctx.fillStyle='#d5e08c';ctx.fillRect(exit.x-20,exit.y-28,40,56);ctx.fillStyle='#202218';ctx.fillRect(exit.x-13,exit.y-21,26,42);ctx.fillStyle='#d5e08c';ctx.beginPath();ctx.arc(exit.x+7,exit.y,2,0,7);ctx.fill();ctx.fillStyle='#d5e08c';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('EXIT',exit.x,exit.y-36)}
 // player with flashlight glow
 let glow=ctx.createRadialGradient(player.x,player.y,18,player.x,player.y,215);glow.addColorStop(0,'rgba(255,250,205,.34)');glow.addColorStop(.5,'rgba(240,232,177,.12)');glow.addColorStop(1,'rgba(240,232,177,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(player.x,player.y,215,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#25271d';ctx.beginPath();ctx.arc(player.x,player.y+2,player.r+2,0,7);ctx.fill();ctx.fillStyle='#d4d0b4';ctx.beginPath();ctx.arc(player.x,player.y,player.r,0,7);ctx.fill();ctx.fillStyle='#d4e08b';ctx.beginPath();ctx.arc(player.x+Math.cos(player.dir)*8,player.y+Math.sin(player.dir)*8,4,0,7);ctx.fill();
 // vignette lighting cone style shadow mask with soft circular aperture
 ctx.restore();let px=player.x-camX,py=player.y-camY;let vg=ctx.createRadialGradient(px,py,115,px,py,Math.max(W,H)*.74);vg.addColorStop(0,'rgba(5,6,5,.04)');vg.addColorStop(.45,'rgba(5,6,5,.48)');vg.addColorStop(1,'rgba(5,6,5,.92)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(state==='playing'){let s=nearestSpill(),nearExit=cleaned===5&&Math.hypot(player.x-exit.x,player.y-exit.y)<75;$('#hint').classList.toggle('hidden',!s&&!nearExit);if(s)$('#hint').innerHTML='PRESS <strong>E</strong> TO MOP SPILL';else if(nearExit)$('#hint').innerHTML='PRESS <strong>E</strong> TO CLOCK OUT';if(nearExit&&keys.e){end(true)}if(cleaned===5&&Math.hypot(player.x-exit.x,player.y-exit.y)>75){} }
}
function frame(now){requestAnimationFrame(frame);let dt=Math.min((now-last)/1000,.05);last=now;if(state==='playing'){move(dt);elapsed+=dt;let left=Math.max(0,180-elapsed),m=Math.floor(left/60),s=Math.floor(left%60);$('#time').textContent=`0${m}:${String(s).padStart(2,'0')}`;if(left<=0)end(false);if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.add('hidden')}}draw(now)}requestAnimationFrame(frame);
