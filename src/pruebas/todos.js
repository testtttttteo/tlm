// partidas cortas de bots con todos los héroes; junta errores de página y de dibujo
const {chromium}=require('playwright');(async()=>{const f=process.argv[2],b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:420}}),er={};const add=t=>{t=String(t).slice(0,260);er[t]=(er[t]||0)+1};
p.on('pageerror',e=>add(e.stack));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))add('C:'+m.text())});
await p.goto(f.startsWith('http')?f:'file://'+f);await p.waitForTimeout(1200);
const L=await p.evaluate(()=>Object.keys(HEROES));console.log(L.length,await p.title());
for(let i=0;i<L.length;i+=6){const H=[...L.slice(i,i+6)];while(H.length<6)H.push('fatum');
 const r=await p.evaluate(async H=>{try{S.mapaArena='claro';S.modoBots='3v3';S.draftModo='libre';const bt=$('b-3v3');bt.click();await new Promise(r=>setTimeout(r,300));const g=S.game;g.draftPausa=false;[...g.players.values()].forEach((q,k)=>{q.bot=true;g.pick(q.id,H[k])});for(let i=0;i<6000&&g.phase!=='combat';i++)g.update(1/30);const t0=performance.now();let c=0;
 while(performance.now()-t0<2600){for(const q of g.players.values()){q.hp=q.st.vidaMax;q.ulti=1e6;if(Math.random()<.25)try{g.castAbility(q,Math.floor(Math.random()*3),{a:Math.random()*6.28,d:60})}catch(e){console.error('cast '+q.build.heroe+' '+e.stack)}}await new Promise(r=>requestAnimationFrame(r));c++}
 const v=[...g.players.values()].map(q=>q.build&&q.build.heroe);return [g.phase,c,v.join()]}catch(e){return 'X '+e.stack.slice(0,300)}},H);console.log(JSON.stringify(r));
 await p.reload();await p.waitForTimeout(700)}
console.log('ERRORES',JSON.stringify(er,null,1));await b.close()})()
