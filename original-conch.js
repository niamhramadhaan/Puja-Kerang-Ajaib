// Newly authored local-space shell; no imported vertices, textures or topology.
// Longitudinal x runs from coiled spire to the siphonal lip. Y is height across it.
export function buildConch(T, rig) {
  const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI, tau=PI*2;
  const body=new T.Group(); body.name='Puja | porcelain conch'; rig.add(body);
  // Prototype-matched presentation: spire left, raised lip right, upright ring.
  // Preserve independently sculpted surfaces, but match the older asset's framing.
  body.rotation.z=.155; body.scale.set(.746,.685,.79);
  const lerp=(a,b,t)=>a+(b-a)*t;
  // Monotone piecewise cubic interpolation respects the sculpted silhouette.
  function profile(points,x){
    if(x<=points[0][0])return points[0][1];
    let i=0;while(i+1<points.length&&x>points[i+1][0])i++;
    if(i===points.length-1)return points[i][1];
    const a=points[i],b=points[i+1],h=b[0]-a[0],t=(x-a[0])/h;
    function slope(j){
      if(!j||j===points.length-1)return 0;
      let p=points[j-1],q=points[j],r=points[j+1],u=(q[1]-p[1])/(q[0]-p[0]),v=(r[1]-q[1])/(r[0]-q[0]);
      return u*v>0?2*u*v/(u+v):0;
    }
    return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*h*slope(i)+(-2*t**3+3*t*t)*b[1]+(t**3-t*t)*h*slope(i+1);
  }
  const hi=[[-2.24,-.027],[-1.99,.12],[-1.83,.46],[-1.63,.63],[-1.43,.9],[-1.22,.97],[-.83,1.29],[-.59,1.32],[-.28,1.11],[.2,1],[.48,1.04],[.8,.7],[1.22,.31],[1.66,.11],[2.10,-.01],[2.24,-.075]];
  const lo=[[-2.24,-.035],[-1.99,-.19],[-1.62,-.50],[-1.44,-.51],[-1.22,-.79],[-.75,-.80],[-.60,-1.04],[.07,-1.12],[.57,-1.05],[.91,-.70],[1.28,-.39],[1.63,-.18],[2.12,-.14],[2.24,-.085]];
  const lower=[[-.70,.495],[-.51,.10],[-.20,-.07],[.10,-.09],[.41,-.03],[.74,-.01],[.89,.02]];
  const upper=[[-.70,.495],[-.55,.49],[-.21,.50],[.08,.57],[.34,.52],[.60,.33],[.89,.02]];
  const sat=x=>Math.min(1,Math.max(0,x));
  function span(x){let h=profile(hi,x),l=profile(lo,x);return [(h+l)/2,(h-l)/2];}
  function edges(x){let [c,r]=span(x),[a,b]=x<=-.70?[profile(lower,-.70),profile(lower,-.70)]:x>=.89?[.02,.02]:[profile(lower,x),profile(upper,x)];return [a,b].map(y=>Math.asin(Math.max(-.98,Math.min(.98,(y-c)/r))));}
  function groove(x,t){
    let d=0;
    for(const [center,w,amp] of [[-1.79,.071,.19],[-1.37,.08,.21],[-.89,.09,.22]]){
      const dx=x-(center+.27*Math.sin(t-.65)+.115*Math.cos(t*2+.2));
      d+=amp*Math.exp(-(dx*dx)/(2*w*w));
    } return d;
  }
  function point(x,t){let [c,r]=span(x);let dent=groove(x,t);
    let rr=r*(1-dent), cos=Math.cos(t);
    return V(x,c+Math.sin(t)*rr,cos*rr*.64);
  }
  const geom=(p,idx,colors,uv)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
  function grid(nx,ny,fn,col){
    let ps=[],idx=[],cs=[],uv=[];for(let i=0;i<=nx;i++){for(let j=0;j<=ny;j++){
      let u=i/nx,v=j/ny,p=fn(u,v);ps.push(p.x,p.y,p.z);uv.push(u,v);if(col){let c=col(u,v,p);cs.push(c.r,c.g,c.b);}
      if(i&&j){let a=i*(ny+1)+j;idx.push(a-ny-2,a-ny-1,a,a-ny-2,a,a-1);}
    }}return geom(ps,idx,col?cs:null,uv)
  }
  const pearl=new T.Color(0xe6dffa), cold=new T.Color(0x94acd9), seam=new T.Color(0x8389b6), warm=new T.Color(0xf9eafd);
  const xs=[-2.24,-.70,.89,2.24];const xr=u=>lerp(xs[Math.min(2,Math.floor(u*3))],xs[Math.min(2,Math.floor(u*3))+1],u===1?1:(u*3)%1);
  function sample(u,v){let x=xr(u),[low,high]=edges(x);return [x,lerp(high,low+tau,v)]}
  function color(u,v,p){let [x,t]=sample(u,v),d=groove(x,t);
    let c=cold.clone().lerp(pearl,sat(.56+.38*Math.sin(t)+.24*Math.cos(t)));
    c.lerp(new T.Color(0x8dbbc7),.17*sat(-Math.sin(t)));
    c.lerp(seam,sat(d*1.7));let lipDistance=Math.min(v,1-v)*tau;
    if(x>-.7&&x<.89)c.lerp(warm,.4*Math.exp(-lipDistance*lipDistance/.025));
    return c;
  }
  // Hand-painted shell grain: tonal streaks and softly broken nacre, not a hard noise overlay.
  // Generated locally, aligned along the existing growth-flow UVs.
  const nacre=document.createElement('canvas');nacre.width=512;nacre.height=256;
  const nc=nacre.getContext('2d'),pixels=nc.createImageData(nacre.width,nacre.height);
  for(let j=0;j<nacre.height;j++)for(let i=0;i<nacre.width;i++){
    const u=i/(nacre.width-1),v=j/(nacre.height-1),k=4*(j*nacre.width+i);
    const flow=Math.sin((14*u+2.3*Math.sin(tau*v)+.35*Math.sin(5*tau*v))*tau);
    const grain=Math.sin((113*u+17*Math.sin(tau*v)+3.1*Math.cos(7*tau*v))*tau);
    const cloud=Math.sin(8*u+3*Math.cos(tau*v))*Math.cos(15*u+tau*v);
    const pearl=245+5*flow+2*grain+3*cloud;
    pixels.data[k]=Math.min(255,pearl+2);pixels.data[k+1]=Math.min(255,pearl);pixels.data[k+2]=Math.min(255,pearl+4);pixels.data[k+3]=255;
  }
  nc.putImageData(pixels,0,0);
  const paintedNacre=new T.CanvasTexture(nacre);paintedNacre.colorSpace=T.SRGBColorSpace;
  const microRelief=new T.CanvasTexture(nacre);microRelief.colorSpace=T.NoColorSpace;
  const porcelain=new T.MeshPhysicalMaterial({vertexColors:true,map:paintedNacre,bumpMap:microRelief,bumpScale:.014,
    roughness:.51,metalness:.025,clearcoat:.21,clearcoatRoughness:.43,side:T.DoubleSide});
  const shell=new T.Mesh(grid(180,86,(u,v)=>point(...sample(u,v)),color),porcelain);shell.name='Spiral enamel | open mantle';body.add(shell);
  function tube(parent,pts,r,material,n=64){let curve=new T.CatmullRomCurve3(pts);let mesh=new T.Mesh(new T.TubeGeometry(curve,n,r,8,false),material);parent.add(mesh);return mesh}
  // Recessed enamel return on both rims, round flesh of the lip rather than a flat cut.
  const lipMat=new T.MeshStandardMaterial({color:0xb6badc,roughness:.59,side:T.DoubleSide});
  const lip=(u,top)=>{let x=lerp(-.70,.89,u),a=edges(x);return point(x,a[top?1:0]);};
  const depth=u=>.055+.14*Math.sin(u*PI)**.6;
  for(let top of [false,true]){
    let m=new T.Mesh(grid(80,8,(u,v)=>{let p=lip(u,top);p.z-=v*depth(u);p.y+=(top?-1:1)*.025*Math.sin(v*PI)*Math.sin(u*PI);return p}),lipMat);
    body.add(m);
  }
  // Woven grille on a curved recessed baffle, independently painted and mipmapped.
  let cv=document.createElement('canvas');cv.width=cv.height=128;let cx=cv.getContext('2d');
  cx.fillStyle='#13232e';cx.fillRect(0,0,128,128);for(let i=-128;i<=256;i+=32){
    for(let sign of [-1,1]){cx.strokeStyle=sign>0?'#53667d':'#8f9aac';cx.lineWidth=6;cx.beginPath();cx.moveTo(i,0);cx.lineTo(i+128*sign,128);cx.stroke();}}
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  let g=grid(85,18,(u,v)=>{let a=lip(u,false),b=lip(u,true),p=a.clone().lerp(b,v);p.z-=depth(u)+.038*Math.sin(PI*v);return p;});
  let uv=g.attributes.uv,pos=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,pos.getX(k)*3.1,pos.getY(k)*3.1);
  body.add(new T.Mesh(g,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.82})));
  // A few tapered incisions just below the shell mouth, integrated in its surface.
  const crease=new T.MeshStandardMaterial({color:0xb0a9ce,roughness:.8});
  for(const u0 of [.15,.28,.48,.64,.79,.93]){let pts=[];for(let j=0;j<9;j++){let u=u0+.034*j/8,x=lerp(-.70,.89,u),a=edges(x)[0];let p=point(x,a-(j/8)*.113);p.z+=.002;pts.push(p)}tube(body,pts,.006,crease,12)}
  // Hardware is authored separately so its pivot stays attached during a pull.
  const socket=V(.015,.79,.21),up=V(0,1,0),restDir=V(.035,.999,0).normalize();
  const hardware=new T.Group();hardware.position.copy(socket);hardware.rotation.z=-.035;rig.add(hardware);
  const paint=(hex,rough=.52)=>new T.MeshStandardMaterial({color:hex,roughness:rough});
  for(let [rad,height,y,hex] of [[.211,.104,-.041,0x737da7],[.182,.083,.021,0xb7bada],[.094,.06,.06,0xece9ee]]){
    let m=new T.Mesh(new T.CylinderGeometry(rad*.90,rad,height,48),paint(hex));m.position.y=y;hardware.add(m)}
  const ring=new T.Group();ring.name='Separate ivory pull ring';
  let r=new T.Mesh(new T.TorusGeometry(.155,.050,18,64),paint(0xfffbed,.32));r.position.y=.235;ring.add(r);
  let stem=new T.Mesh(new T.CapsuleGeometry(.052,.068,6,16),paint(0xf3eee1));stem.position.y=.06;ring.add(stem);
  const cord=new T.Mesh(new T.CylinderGeometry(.021,.021,1,12),paint(0xe4dfcd));rig.add(ring,cord);
  // A soft diffused shadow gives the hovering silhouette a sense of depth against
  // the painted seabed without adding an opaque polygon, or changing hit targets.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=64;
  const sc=shadowCanvas.getContext('2d');sc.save();sc.scale(1,.5);
  const haze=sc.createRadialGradient(64,64,8,64,64,64);
  haze.addColorStop(0,'rgba(19,45,44,.55)');haze.addColorStop(.45,'rgba(19,45,44,.26)');haze.addColorStop(1,'rgba(19,45,44,0)');
  sc.fillStyle=haze;sc.fillRect(0,0,128,128);sc.restore();
  const shadowTex=new T.CanvasTexture(shadowCanvas);shadowTex.colorSpace=T.SRGBColorSpace;
  const shadow=new T.Sprite(new T.SpriteMaterial({map:shadowTex,transparent:true,opacity:.58,depthWrite:false}));
  shadow.scale.set(3.05,.43,1);shadow.position.set(.12,-1.08,-.65);shadow.renderOrder=-2;rig.add(shadow);
  return {ring,cord,socket,up,ringAxis:up,restDir};
}

