// Painted kelp: continuous piecewise bending, with the root row pinned.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const records = [];
  let clock = 0, frame = 0, previous = 0;
  for (const img of document.querySelectorAll('img.layer')) {
    const front = img.src.endsWith('/front.png');
    if (!front && !img.src.endsWith('/mid.png')) continue;
    const box = document.createElement('div');
    box.className = 'layer'; box.dataset.depth = img.dataset.depth;
    img.before(box); box.append(img); img.className = '';
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden','true');
    c.style.cssText = img.style.cssText+';display:none';
    box.append(c);
    const ctx = c.getContext('2d');
    if (!ctx) continue;
    records.push({img,c,ctx,front, cuts:front?[0,.5,1]:[0,.135,.26,.395,.566,.692,.817,1]});
  }
  function paint(r,t) {
    const {img,c,ctx,front,cuts} = r;
    if (!img.complete || !img.naturalWidth) return;
    const w=img.naturalWidth,h=img.naturalHeight;
    if(c.width!==w || c.height!==h){c.width=w;c.height=h}
    ctx.resetTransform();ctx.clearRect(0,0,w,h);
    const root=Math.round(h*(front?.81:.365)), start=Math.round(h*(front?.20:0));
    ctx.drawImage(img,0,root,w,h-root,0,root,w,h-root);
    for(let i=0;i<cuts.length-1;i++){
      const x=Math.round(cuts[i]*w),width=Math.round(cuts[i+1]*w)-x;
      const phase=i*1.71+(front?1.4:0);
      const offset=y=>{
        const a=Math.min(1,Math.max(0,(root-y)/(root-start)));
        return (front?32:21)*a*a*(Math.sin(.79*t+phase+.70*a)*.64+Math.sin(.46*t-.6*phase+1.1*a)*.36);
      };
      for(let j=0;j<8;j++){
        const y0=Math.round(start+(root-start)*j/8),y1=Math.round(start+(root-start)*(j+1)/8);
        const dx=offset(y0), shear=(offset(y1)-dx)/(y1-y0);
        ctx.setTransform(1,0,shear,1,dx-shear*y0,0);
        ctx.drawImage(img,x,y0,width,y1-y0,x,y0,width,y1-y0);
      }
    }
    img.style.visibility='hidden';c.style.display='block';
  }
  function tick(now){
    frame=0;
    if(reduce.matches||document.hidden)return;
    if(!previous || now-previous>=40){clock+=previous?Math.min(.1,(now-previous)/1000):0;previous=now;for(const r of records)paint(r,clock)}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);previous=0;
    if(reduce.matches){for(const r of records){r.img.style.visibility='visible';r.c.style.display='none'}}
    if(!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
})();
