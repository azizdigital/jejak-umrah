/* Jana src/data_atlas.js: kedudukan piksel tempat itinerari pada peta atlas Teman Umrah.
   Kaedah: afin (lon/lat→piksel) + pembetulan baki IDW daripada pin sedia ada. Guna: node tools/atlas.js */
const fs=require('fs'), path=require('path'); const R=path.join(__dirname,'..');
global.L=(bm,en)=>({bm,en:en??bm});
const rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let s=rd('tools/tu_app_peta.js'); eval(s.slice(s.indexOf('const PETA = {'),s.indexOf('const PETA_ORDER')).replace('const PETA','global.PETA'));
eval(rd('src/data_peta.js').replace('const PETA_LAY','global.PETA_LAY'));
eval((rd('src/data_ziarah1.js')+rd('src/data_ziarah2.js')+rd('src/data_ziarah3.js')+rd('src/data_places.js')).replace(/^const (\w+)/gm,'global.$1'));
eval(rd('src/data_trip.js').replace(/^const (\w+)/gm,'global.$1'));
const ll=id=>{ const z=ZIARAH.find(x=>x.id===id); return (z&&z.ll)||PLACE_LL[id]||null; };
const ids=[...new Set(DAYS.flatMap(d=>d.acts.flatMap(a=>a.places||[])))];
const out={};
for(const k of ['makkah','madinah','saudi']){
  const P=PETA[k].pins, Q=PETA_LAY[k].pins, B=PETA[k].box; // [lonMin,lonMax,latMin,latMax]
  const pts=P.map((p,i)=>({lo:p.lo,la:p.la,x:Q[i][0],y:Q[i][1],zs:p.zs||[]}));
  const solve=col=>{ let A=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0]; for(const r of pts){const v=[r.lo,r.la,1]; for(let i=0;i<3;i++){b[i]+=v[i]*r[col]; for(let j=0;j<3;j++)A[i][j]+=v[i]*v[j];}}
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const f=A[j][i]/A[i][i]; for(let q=i;q<3;q++)A[j][q]-=f*A[i][q]; b[j]-=f*b[i];}
    const x=[0,0,0]; for(let i=2;i>=0;i--){let t=b[i]; for(let j=i+1;j<3;j++)t-=A[i][j]*x[j]; x[i]=t/A[i][i];} return x; };
  const cx=solve('x'), cy=solve('y'); const aff=(lo,la)=>[cx[0]*lo+cx[1]*la+cx[2], cy[0]*lo+cy[1]*la+cy[2]];
  pts.forEach(p=>{ const a=aff(p.lo,p.la); p.dx=p.x-a[0]; p.dy=p.y-a[1]; });
  const pin={};
  for(const id of ids){ const c=ll(id); if(!c) continue; const [lo,la]=c;
    if(lo<B[0]||lo>B[1]||la<B[2]||la>B[3]) continue;
    const exact=pts.find(p=>p.zs.includes(id)); if(exact){ pin[id]=[exact.x,exact.y]; continue; }
    let sw=0,sx=0,sy=0; for(const p of pts){ const d=Math.hypot(p.lo-lo,p.la-la)+1e-6, w=1/(d*d); sw+=w; sx+=w*p.dx; sy+=w*p.dy; }
    const a=aff(lo,la); pin[id]=[Math.round(a[0]+sx/sw), Math.round(a[1]+sy/sw)];
  }
  out[k]={img:PETA_LAY[k].img,W:PETA_LAY[k].W,H:PETA_LAY[k].H,t:PETA[k].t,pin};
}
fs.writeFileSync(path.join(R,'src/data_atlas.js'),'/* dijana oleh tools/atlas.js — jangan sunting tangan */\nconst ATLAS = '+JSON.stringify(out)+';\n');
for(const k in out) console.log(k, Object.keys(out[k].pin).length, JSON.stringify(out[k].pin));
console.log('tiada koordinat:', ids.filter(i=>!ll(i)).join(' '));
