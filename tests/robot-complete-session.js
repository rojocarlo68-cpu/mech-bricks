// One-session regression: level changes, restart, retry and resize-during-load
// must leave the HD robot complete while it is still at 100%.
// Usage: node tests/robot-complete-session.js
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||(()=>{try{return require.resolve('playwright');}catch(_){return '/workspace/emerger/node_modules/playwright';}})());

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1,serviceWorkers:'block'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});

  await page.route(u=>u.pathname.endsWith('/game.js'),async route=>{
    const resp=await route.fetch();
    let body=await resp.text();
    const i=body.lastIndexOf('})();');
    const hook=`
window.T={
  next(){return startNextLevel();},
  fresh(){return startNewGameFromTitle({skipIntro:true});},
  damage(){let n=0;for(const b of bricks){if(b.alive&&Math.random()<0.45){b.alive=false;n++;}}return n;},
  intact(){return bricks.length>0 && bricks.every(b=>b.alive&&!b.falling&&!b.settled);},
  coverage(){
    if(!hd||!sa||!hd.frames||!hd.layers)return {skip:true,level:level().id};
    const f=sa.active;
    const cv=hd.layers[f];
    if(!cv)return {missingLayer:true,level:level().id,lid:hd.lid};
    const src=hd.frames[f];
    const gw=cols*cellScreen, gh=rows*cellScreen;
    const c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height;
    const g=c.getContext('2d');
    g.setTransform(dpr,0,0,dpr,cv.hdLeft||0,cv.hdTop||0);
    g.drawImage(src,originX,originY,gw,gh);
    const a=g.getImageData(0,0,c.width,c.height).data;
    const b=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
    let srcN=0, miss=0;
    for(let i=3;i<a.length;i+=8){ if(a[i]>180){srcN++; if(b[i]<=180) miss++;} }
    return {level:level().id,lid:hd.lid,cols,rows,intact:bricks.every(b=>b.alive&&!b.falling&&!b.settled),ratio:srcN?+(miss/srcN).toFixed(4):0};
  }
};`;
    await route.fulfill({response:resp,body:body.slice(0,i)+hook+body.slice(i)});
  });

  // Widen the gap between installing the next robot frames and rebuilding the grid.
  await page.route(/mech-level|bg/, async route=>{
    await new Promise(r=>setTimeout(r, 180));
    await route.continue();
  });

  await page.goto((process.env.BASE||'http://127.0.0.1:8830')+'/?level=1&notitle=1&skipintro=1');
  await page.waitForTimeout(2800);

  const failures=[];
  async function check(tag){
    await page.waitForTimeout(800);
    const c=await page.evaluate(()=>T.coverage());
    const ok=c && !c.skip && !c.missingLayer && c.intact && c.lid===c.level && c.ratio<=0.03;
    console.log((ok?'OK ':'FAIL ')+tag, JSON.stringify(c));
    if(!ok) failures.push(tag+' '+JSON.stringify(c));
  }

  await check('start L1');
  for (const tag of ['next L2','next L3','next L4','next L5','next L6','next L7']) {
    await page.evaluate(()=>T.damage());
    await page.evaluate(()=>T.next());
    await check(tag);
  }

  await page.evaluate(()=>T.damage());
  await page.click('#reset');
  await check('restart L7');

  await page.evaluate(()=>T.damage());
  await page.evaluate(()=>T.fresh());
  await check('retry to L1');

  await page.evaluate(()=>T.damage());
  const np=page.evaluate(()=>T.next());
  await page.waitForTimeout(80);
  await page.setViewportSize({width:1100,height:760});
  await np;
  await check('resize during next L2');

  await page.evaluate(()=>T.damage());
  const np2=page.evaluate(()=>T.next());
  await page.waitForTimeout(40);
  await page.setViewportSize({width:900,height:700});
  await page.waitForTimeout(220);
  await page.setViewportSize({width:1200,height:780});
  await np2;
  await check('double resize during next L3');

  if(errors.length) failures.push('console '+errors.slice(0,5).join(' | '));
  await browser.close();
  if(failures.length){
    console.error('FAILED\n'+failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS');
})().catch(e=>{console.error(e);process.exit(1);});
