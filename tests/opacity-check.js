
// Permanent night opacity check. Usage: node opacity-check.js [level ...]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||(()=>{try{return require.resolve('playwright');}catch(_){return '/workspace/emerger/node_modules/playwright';}})());

const HOOK = String.raw`window.OP={
 setup(f){
   paused=true;launched=true;
   ball.x=W-15;ball.y=H-120;ball.vx=ball.vy=0;
   particles=[];bombExplosions=[];
   if(typeof elecReset==='function')elecReset();
   nightFlashes=[];
   if(sa && sa.vis && sa.vis[f])saSetFrame(f);
   // Put Level 2 and 3 in front of the bright headlights.
   if(level().nightSceneryLight && nightBgRect){
     const r=nightBgRect, cfg=level().nightSceneryLight;
     const glow=cfg.glows&&cfg.glows[0];
     const target=r.dx+(glow?glow[0]:.48)*r.dw;
     const center=originX+cols*cellScreen/2;
     structureDX=target-center;
     if(glow){
       structureDY=r.dy+glow[1]*r.dh-(originY+rows*cellScreen/2);
       // Keep the complete robot inside the viewport so its interior can be sampled.
       const rw=cols*cellScreen,rh=rows*cellScreen;
       const clampAxis=(offset,origin,size,limit)=>{
         const lo=8-origin,hi=limit-8-size-origin;
         if(lo>hi)return limit/2-size/2-origin;
         return Math.max(lo,Math.min(hi,offset));
       };
       structureDX=clampAxis(structureDX,originX,rw,W);
       structureDY=clampAxis(structureDY,originY,rh,H);
     }
   }
   draw();draw();
   return {level:level().id,night:nightActive(),frame:sa&&sa.active};
 },
 check(kind){
   const realNow=performance.now.bind(performance), frozen=realNow();
   const realDate=Date.now, frozenDate=realDate();
   const realRandom=Math.random;
   const originalBg=drawBackground;
   const originalImg=bgImg, originalCache=nightSceneryCache, originalMask=nightBgMask, originalMaskSrc=nightBgMaskSrc;
   const originalRoad=anchoredRoadCache;
   try{
     performance.now=()=>frozen;Date.now=()=>frozenDate;
     let seed=12345;
     const resetRandom=()=>{seed=12345;};
     Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
     const render=(bg)=>{if(bg)drawBackground=bg;else drawBackground=originalBg;resetRandom();draw();return ctx.getImageData(0,0,canvas.width,canvas.height).data;};
     // Use screen-space backgrounds to isolate foreground opacity.
     const solid=color=>function(){ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle=color;ctx.fillRect(-50,-50,W+100,H+100);ctx.restore();};
     const white=render(solid('#ffffff'));
     const magenta=render(solid('#ff00ff'));

     // Swap the actual background image, including every lighting mask derived from it.
     let magentaImage=null, originalImageRender=null;
     resetRandom();originalImageRender=render(originalBg);
     const replacement=document.createElement('canvas');
     replacement.width=originalImg.naturalWidth;replacement.height=originalImg.naturalHeight;
     const rg=replacement.getContext('2d');rg.fillStyle='#ff00ff';rg.fillRect(0,0,replacement.width,replacement.height);
     Object.defineProperties(replacement,{
       naturalWidth:{value:replacement.width},naturalHeight:{value:replacement.height},
       src:{value:originalImg.src},complete:{value:true}
     });
     try{
       bgImg=replacement;
       magentaImage=render(originalBg);
     }finally{
       bgImg=originalImg;
       nightSceneryCache=originalCache;
       nightBgMask=originalMask;
       nightBgMaskSrc=originalMaskSrc;
       anchoredRoadCache=originalRoad;
     }

     // Restore the original lighting masks so both real-scenery renders use identical lighting.
     drawBackground=originalBg;
     resetRandom();draw();
     const normal=ctx.getImageData(0,0,canvas.width,canvas.height).data;

     // Brighten the night-scenery cache to pure magenta without changing lighting masks.
     // This detects scenery light painted over the robot.
     let scenery=null;
     if(nightSceneryCache){
       const old=nightSceneryCache.canvas;
       const c=document.createElement('canvas');c.width=old.width;c.height=old.height;
       const g=c.getContext('2d');g.fillStyle='#ff00ff';g.fillRect(0,0,c.width,c.height);
       nightSceneryCache.canvas=c;
       scenery=render(originalBg);
       nightSceneryCache.canvas=old;
     }

     const mask=document.createElement('canvas');mask.width=canvas.width;mask.height=canvas.height;
     const m=mask.getContext('2d',{willReadFrequently:true});
     resetRandom();
     // Capture the same camera transform from the main draw.
     let transform=null;
     drawBackground=function(){transform=ctx.getTransform();originalBg.apply(this,arguments);};
     draw();
     drawBackground=originalBg;
     m.setTransform(transform);
     const main=ctx;
     try{
       ctx=m;
       if(kind==='debris')hdDrawChunks();
       else if(hd && hd.frames && sa){
         // Independent reference: original source texture for this pose.
         const f=sa.active;
         const flying=structureUsesRotation();
         if(flying&&(structureDX||structureDY||structureAngle)){
           const {cx0,cy0,cx,cy}=structureCenters();
           m.translate(cx,cy);m.rotate(structureAngle);m.translate(-cx0,-cy0);
         }else m.translate(structureDX,structureDY);
         m.drawImage(hd.frames[f],originX,originY,cols*cellScreen,rows*cellScreen);
       }
     }finally{ctx=main;}
     const md=m.getImageData(0,0,mask.width,mask.height).data;
     let samples=0,changed=0,sceneryChanged=0,imageChanged=0,maxDiff=0;
     const cw=mask.width,ch=mask.height;
     // Keep a margin around silhouettes; antialiased edges are allowed.
     const margin=Math.max(2,Math.ceil(2*dpr));
     for(let y=margin;y<ch-margin;y+=3)for(let x=margin;x<cw-margin;x+=3){
       const i=(y*cw+x)*4;
       if(md[i+3]<250)continue;
       let inside=true;
       for(let oy=-margin;oy<=margin&&inside;oy++){
         for(let ox=-margin;ox<=margin;ox++){
           if(md[((y+oy)*cw+x+ox)*4+3]<250){inside=false;break;}
         }
       }
       if(!inside)continue;
       samples++;
       const d=Math.max(Math.abs(white[i]-magenta[i]),Math.abs(white[i+1]-magenta[i+1]),Math.abs(white[i+2]-magenta[i+2]));
       const s=scenery?Math.max(Math.abs(normal[i]-scenery[i]),Math.abs(normal[i+1]-scenery[i+1]),Math.abs(normal[i+2]-scenery[i+2])):0;
       const im=Math.max(Math.abs(originalImageRender[i]-magentaImage[i]),Math.abs(originalImageRender[i+1]-magentaImage[i+1]),Math.abs(originalImageRender[i+2]-magentaImage[i+2]));
       if(im>3)imageChanged++;
       if(im>3)maxDiff=Math.max(maxDiff,im);
       if(d>3)changed++;
       if(s>3)sceneryChanged++;
       maxDiff=Math.max(maxDiff,d,s);
     }
     let backgroundChanged=0;
     for(let j=0;j<white.length;j+=4*31)if(Math.abs(originalImageRender[j+1]-magentaImage[j+1])>10)backgroundChanged++;
     draw();
     return {kind:kind||'robot',level:level().id,night:nightActive(),frame:sa&&sa.active,samples,changed,sceneryChanged,imageChanged,backgroundChanged,maxDiff,
       pass:nightActive()&&samples>=30&&backgroundChanged>=30&&changed===0&&sceneryChanged===0&&imageChanged===0};
   }finally{
     drawBackground=originalBg;
     performance.now=realNow;Date.now=realDate;Math.random=realRandom;
   }
 },
 detach(){
   // Detach a visible group into a falling chunk without changing gameplay code.
   const visible=bricks.filter(b=>elecVisible(b));
   const c=visible[Math.floor(visible.length*.48)];
   const members=visible.filter(b=>Math.abs(b.ix-c.ix)<=5&&Math.abs(b.iy-c.iy)<=5);
   for(const b of members){b.falling=true;b.alive=true;}
   hdSpawnChunk(members,sa.active);
   hdSupportDirty=true;hdFlushSupport();
   draw();
   return {chunks:hd.chunks.length,frags:hd.frags.length};
 },
 debris(){
   const chunks=hd.chunks.filter(c=>c.state==='fall');
   const deb=hdEnsureDebris(),dc=deb.getContext('2d');
   for(const c of chunks){
     dc.save();dc.setTransform(dpr,0,0,dpr,0,0);
     dc.drawImage(c.sprite,c.cx-c.sw/2,c.cy-c.sh/2,c.sw,c.sh);
     dc.restore();
     c.state='done';
   }
   draw();
 }
};`;

async function open(browser,lv,opts={}){
 const context=await browser.newContext({viewport:{width:473,height:1024},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(u=>u.pathname.endsWith('/game.js'),async route=>{
   const resp=await route.fetch();let body=await resp.text();const i=body.lastIndexOf('})();');
   await route.fulfill({response:resp,body:body.slice(0,i)+HOOK+body.slice(i)});
 });
 await page.goto((opts.base||process.env.BASE||'http://127.0.0.1:8830')+'/?level='+lv+'&notitle=1&skipintro=1');
 await page.waitForFunction(()=>window.OP&&document.querySelector('canvas'),null,{timeout:20000});
 await page.waitForTimeout(2200);
 await page.addStyleTag({content:'#hint{display:none!important}'});
 return {context,page,errors};
}
async function assertOpaque(page,kind){
 const result=await page.evaluate(k=>window.OP.check(k),kind||'robot');
 console.log(JSON.stringify(result));
 if(!result.pass)throw new Error('Robot opacity check failed: '+JSON.stringify(result));
 return result;
}
module.exports={HOOK,assertOpaque,open};

if(require.main===module)(async()=>{
 const levels=process.argv.slice(2).map(Number).filter(Boolean);
 if(!levels.length)levels.push(1,2,3,4,5);
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
 let failed=false;
 try{
  for(const lv of levels){
   const {context,page,errors}=await open(browser,lv);
   try{
    const poses=process.env.ALL_POSES==='1'?[0,1,2,3]:[0,3];
    for(const f of poses){
      await page.evaluate(f=>OP.setup(f),f);
      try{await assertOpaque(page,'robot');}catch(e){failed=true;console.error(e.message);}
      if(process.env.TAG && f===poses[poses.length-1])await page.screenshot({path:'/workspace/ark30-tests/'+process.env.TAG+'-l'+lv+'-opacity.png'});
    }
    if(process.env.CHUNKS!=='0'){
      console.log('detach',await page.evaluate(()=>OP.detach()));
      for(const k of ['debris']){
        try{await assertOpaque(page,k);}catch(e){failed=true;console.error(e.message);}
      }
      await page.evaluate(()=>OP.debris());
      try{await assertOpaque(page,'debris');}catch(e){failed=true;console.error(e.message);}
    }
    if(errors.length){failed=true;console.error('errors',errors);}
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
