// Rebuild: node scripts/generate-network-header.mjs
import {readFileSync,writeFileSync} from "node:fs";
function generate(base) {
  // Deterministic weighted test fixture; membership is not passed to clustering.
  let seed=71;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const n=39, E=[], seen=new Set();
  function add(i,j,w){if(i===j)return;const a=Math.min(i,j),b=Math.max(i,j),key=a+":"+b;if(seen.has(key))return;seen.add(key);E.push({a,b,w});}
  for(let c=0;c<3;c++){for(let j=1;j<13;j++)add(13*c,13*c+j,8+Math.floor(rand()*3));for(let j=1;j<=12;j++)add(13*c+j,13*c+(j%12)+1,3+Math.floor(rand()*3));}
  add(0,13,2);add(13,26,2);add(0,26,2);
  while(E.length<110){let i=Math.floor(rand()*n),j=Math.floor(rand()*n);add(i,j,Math.floor(i/13)===Math.floor(j/13)?2:1);}
  const total=E.reduce((s,e)=>s+e.w,0),deg=Array(n).fill(0);for(const e of E){deg[e.a]+=e.w;deg[e.b]+=e.w;}
  // Greedy agglomeration maximizing weighted modularity gain.
  let groups=Array.from({length:n},(_,i)=>[i]),merges=0;
  while(true){let best=1e-12,pair=null;const membership=Array(n);groups.forEach((g,k)=>g.forEach(i=>membership[i]=k));const d=groups.map(g=>g.reduce((s,i)=>s+deg[i],0));const between=groups.map(()=>Array(groups.length).fill(0));for(const e of E){let a=membership[e.a],b=membership[e.b];if(a!==b){between[a][b]+=e.w;between[b][a]+=e.w;}}
    for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){let gain=between[a][b]/total-d[a]*d[b]/(2*total*total);if(gain>best){best=gain;pair=[a,b];}}
    if(!pair)break;const [a,b]=pair;groups[a]=groups[a].concat(groups[b]);groups.splice(b,1);merges++;
  }
  groups.sort((a,b)=>Math.min(...a)-Math.min(...b));const labels=Array(n);groups.forEach((g,k)=>g.forEach(i=>labels[i]=k));const q=groups.reduce((s,g,k)=>s+E.filter(e=>labels[e.a]===k&&labels[e.b]===k).reduce((t,e)=>t+e.w,0)/total-(g.reduce((t,i)=>t+deg[i],0)/(2*total))**2,0);
  // Maximum-weight spanning tree; preserves every vertex and connectivity.
  const parent=Array.from({length:n},(_,i)=>i);function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}
  const kept=[],removed=[];for(const e of [...E].sort((a,b)=>b.w-a.w||a.a-b.a||a.b-b.b)){let a=root(e.a),b=root(e.b);if(a===b)removed.push(e);else{parent[a]=b;kept.push(e);}}
  if(kept.length!==n-1||new Set(parent.map((_,i)=>root(i))).size!==1)throw Error("Disconnected fixture");
  // Native 3D damped force-directed integration in centered model coordinates.
  // Fibonacci sphere with deterministic radial jitter; no fixed depth layer.
  const centers=groups.map((_,k)=>{const a=-Math.PI/2+k*2*Math.PI/groups.length;return [72*Math.cos(a),48*Math.sin(a),38*Math.sin(a+.75)];});
  const p=Array.from({length:n},(_,i)=>{
    const z=1-2*(i+.5)/n,angle=i*Math.PI*(3-Math.sqrt(5)),r=126+24*rand(),h=Math.sqrt(1-z*z);
    return [r*h*Math.cos(angle),r*h*Math.sin(angle),r*z];
  }),v=p.map(()=>[0,0,0]),snap=[p.map(a=>a.slice())],steps=[0,10,20,35,55,80,120,160,200];
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const repulsion=6;
  for(let t=1;t<=200;t++){
    const f=p.map(()=>[0,0,0]),progress=Math.min(1,t/110);
    for(let i=0;i<n;i++){const center=centers[labels[i]];for(let d=0;d<3;d++)f[i][d]+=(center[d]-p[i][d])*(.008+.025*progress);}
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const delta=p[i].map((x,d)=>x-p[j][d]),r=Math.max(4,Math.hypot(...delta)),force=repulsion/(r*r);
      for(let d=0;d<3;d++){f[i][d]+=force*delta[d];f[j][d]-=force*delta[d];}
    }
    for(const e of kept){
      const delta=p[e.b].map((x,d)=>x-p[e.a][d]),r=Math.max(1,Math.hypot(...delta)),rest=labels[e.a]===labels[e.b]?31:90,force=.021*(r-rest)/r;
      for(let d=0;d<3;d++){f[e.a][d]+=force*delta[d];f[e.b][d]-=force*delta[d];}
    }
    for(let i=0;i<n;i++)for(let d=0;d<3;d++){v[i][d]=clamp(.78*v[i][d]+f[i][d],-12,12);p[i][d]=clamp(p[i][d]+v[i][d],-165,165);}
    if(steps.includes(t))snap.push(p.map(a=>a.slice()));
  }
  // Perspective projection of the evolving volumetric graph.
  // Cosine contraction and a full rotation yield an exactly closed periodic loop.
  const fmt=x=>String(Number((Math.abs(x)<.005?0:x).toFixed(2))),colors=["#82D6D6","#E6BC78","#8CC7AF","#A8B9E0"];
  const count=73, cycle=18;
  const phases=Array.from({length:count},(_,k)=>k/(count-1));
  const compression=t=>(1-Math.cos(2*Math.PI*t))/2;
  const project=t=>{
    const c=compression(t),u=c*(snap.length-1),j=Math.min(snap.length-2,Math.floor(u)),a=u-j;
    // Monotone cubic Hermite interpolation between computed solver snapshots.
    // Shared projected samples keep edges and vertices attached.
    const tangent=(l,r)=>l*r<=0?0:2*l*r/(l+r);
    const blend=snap[j].map((p,i)=>p.map((x,d)=>{
      const y=snap[j+1][i][d],delta=y-x;
      const left=j===0?delta:x-snap[j-1][i][d],right=j+2===snap.length?delta:snap[j+2][i][d]-y;
      const m0=tangent(left,delta),m1=tangent(delta,right),a2=a*a,a3=a2*a;
      return (2*a3-3*a2+1)*x+(a3-2*a2+a)*m0+(-2*a3+3*a2)*y+(a3-a2)*m1;
    }));
    const center=[0,1,2].map(d=>blend.reduce((s,p)=>s+p[d],0)/n);
    const yaw=2*Math.PI*t+.3,tilt=.24+.18*Math.sin(2*Math.PI*t),scale=.79*(1-.50*c);
    return blend.map((p,i)=>{
      const x=(p[0]-center[0])*scale,y=(p[1]-center[1])*scale,z=(p[2]-center[2])*scale;
      const rx=x*Math.cos(yaw)+z*Math.sin(yaw),rz=-x*Math.sin(yaw)+z*Math.cos(yaw);
      const ry=y*Math.cos(tilt)-rz*Math.sin(tilt),depth=y*Math.sin(tilt)+rz*Math.cos(tilt);
      const perspective=420/(420-depth);
      return [956+rx*perspective,148+8*Math.sin(2*Math.PI*t)+ry*perspective,perspective];
    });
  };
  const frames=phases.map(project);frames[count-1]=frames[0].map(p=>p.slice());
  // Uniform samples use SVG linear interpolation with implicit evenly spaced times.
  const track=(attr,vals)=>`<animate attributeName="${attr}" values="${vals.join(";")}" calcMode="linear" dur="${cycle}s" repeatCount="indefinite"/>`;
  const fade=(power,opacity)=>phases.map(t=>fmt(opacity*Math.pow(1-compression(t),power)));
  const path=(es,pos)=>es.map(e=>`M${fmt(pos[e.a][0])} ${fmt(pos[e.a][1])}L${fmt(pos[e.b][0])} ${fmt(pos[e.b][1])}`).join("");
  let moving="",still="";const final=frames[(count-1)/2];
  // Depth cues share the same perspective samples as the geometry.
  const depthOpacity=s=>clamp(.76+(s-1)*1.35,.43,1);
  const edgeDepth=(frame,e)=>(frame[e.a][2]+frame[e.b][2])/2;
  // Native SVG image mode does not support runtime z-buffer sorting.
  // Approximate occlusion by attenuating projected primitives behind nearer nodes.
  const radiusAt=(frame,i,t)=>Math.min(5.5,2.1+deg[i]/45)*frame[i][2]*(1-.23*compression(t));
  function visibility(frame,x,y,z,r,t,excluded){
    let transmission=1;
    for(let k=0;k<n;k++){
      if(excluded.includes(k)||frame[k][2]<=z)continue;
      const front=frame[k],distance=Math.hypot(x-front[0],y-front[1]);
      const cover=clamp((radiusAt(frame,k,t)+r-distance)/Math.max(1,2*r),0,1);
      const strength=clamp((front[2]-z)*12,0,1);
      transmission*=1-.72*cover*strength;
    }
    return clamp(transmission,.18,1);
  }
  const nodeVisibility=(frame,i,t)=>visibility(frame,frame[i][0],frame[i][1],frame[i][2],radiusAt(frame,i,t),t,[i]);
  const edgeVisibility=(frame,e,t)=>{
    const a=frame[e.a],b=frame[e.b];
    return [.2,.4,.6,.8].reduce((sum,u)=>sum+visibility(frame,a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]),1,t,[e.a,e.b]),0)/4;
  };
  const sample=fn=>frames.map((frame,k)=>fmt(fn(frame,phases[k])));
  const periodic=fn=>sample((_,t)=>fn(t));
  // Subdued orbital reference and illumination, without raster images or filters.
  moving+=`<ellipse cx="956" cy="199" rx="83" ry="22" fill="none" stroke="#82D6D6" stroke-width=".75" stroke-dasharray="3 6" opacity=".10">${track("rx",periodic(t=>149-66*compression(t)))}${track("ry",periodic(t=>43-21*compression(t)))}${track("cy",periodic(t=>224-25*compression(t)+4*Math.sin(2*Math.PI*t)))}${track("opacity",periodic(t=>.15-.05*compression(t)))}${track("stroke-dashoffset",periodic(t=>9*Math.sin(2*Math.PI*t)))}</ellipse>`;
  moving+=`<ellipse cx="956" cy="148" rx="95" ry="66" fill="#82D6D6" opacity=".025">${track("rx",periodic(t=>150-55*compression(t)))}${track("ry",periodic(t=>92-26*compression(t)))}${track("opacity",periodic(t=>.015+.025*compression(t)))}</ellipse>`;
  function paths(es,color,fade){if(!es.length)return;moving+=`<path fill="none" stroke="${color}" stroke-width=".65" opacity="0" d="${path(es,final)}">${track("d",frames.map(a=>path(es,a)))}${track("opacity",fade)}</path>`;}
  paths(removed.filter(e=>e.w<=1),"#9AB6C4",fade(3,.29));paths(removed.filter(e=>e.w>1),"#A4BEC7",fade(1.5,.33));
  for(const e of kept){
    const color=labels[e.a]===labels[e.b]?colors[labels[e.a]%colors.length]:"#A8B9E0";
    const width=s=>clamp(1.05*s,.65,1.75);
    const attr=`fill="none" stroke="${color}" stroke-linecap="round" stroke-width="${fmt(width(edgeDepth(final,e)))}" opacity="${fmt(depthOpacity(edgeDepth(final,e))*edgeVisibility(final,e,.5))}" d="${path([e],final)}"`;
    moving+=`<path ${attr}>${track("d",frames.map(a=>path([e],a)))}${track("stroke-width",sample(a=>width(edgeDepth(a,e))))}${track("opacity",sample((a,t)=>depthOpacity(edgeDepth(a,e))*edgeVisibility(a,e,t)))}</path>`;
    still+=`<path ${attr}/>`;
  }
  for(let i=0;i<n;i++){
    const radius=Math.min(5.5,2.1+deg[i]/45),r=(a,t)=>radius*a[i][2]*(1-.23*compression(t));
    const color=colors[labels[i]%colors.length],cx=fmt(final[i][0]),cy=fmt(final[i][1]);
    const nodeTracks=track("cx",sample(a=>a[i][0]))+track("cy",sample(a=>a[i][1]));
    const attr=`r="${fmt(r(final,.5))}" fill="${color}" opacity="${fmt(depthOpacity(final[i][2])*nodeVisibility(final,i,.5))}"`;
    if(deg[i]>=50) moving+=`<circle cx="${cx}" cy="${cy}" r="${fmt(2.1*r(final,.5))}" fill="${color}" opacity=".12">${nodeTracks}${track("r",sample((a,t)=>2.1*r(a,t)))}${track("opacity",sample((a,t)=>.16*depthOpacity(a[i][2])*nodeVisibility(a,i,t)))}</circle>`;
    moving+=`<circle ${attr} cx="${cx}" cy="${cy}">${nodeTracks}${track("r",sample(r))}${track("opacity",sample((a,t)=>depthOpacity(a[i][2])*nodeVisibility(a,i,t)))}</circle>`;
    still+=`<circle ${attr} cx="${cx}" cy="${cy}"/>`;
  }
  const block=`<style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style>\n<g class="still">${still}</g>\n<g class="motion">${moving}</g>`;
  const svg=base.replace(/<g stroke="#8EB5AF"[\s\S]*?<\/g>/,block).replace("fine-line network motif","synthetic weighted graph showing community detection and connectivity-preserving edge reduction");
  const tracks=[...svg.matchAll(/<animate attributeName="([^"]+)" values="([^"]+)" calcMode="linear"/g)];
  if(tracks.some(m=>m[2].split(";").length!==count||m[2].split(";")[0]!==m[2].split(";").at(-1)))throw Error("Invalid tracks");
  if(!snap.every(a=>a.every(b=>b.every(Number.isFinite))))throw Error("Nonfinite coordinate");
  const spread=a=>a.reduce((s,p,i)=>s+Math.hypot(...p.map((x,d)=>x-centers[labels[i]][d])),0)/n;
  if(spread(snap.at(-1))>=spread(snap[0]))throw Error("Layout failed condensation gate");
  const extent=frame=>Math.max(...frame.map(p=>Math.hypot(p[0]-956,p[1]-148)));
  if(!frames.every(frame=>frame.every(p=>p.every(Number.isFinite)&&p[0]>730&&p[0]<1182&&p[1]>16&&p[1]<280)))throw Error("Projected geometry exceeds panel");
  if(extent(final)>.5*extent(frames[0]))throw Error("Projection failed 50% contraction gate");
  const radialRms=frame=>{const center=[0,1,2].map(d=>frame.reduce((s,p)=>s+p[d],0)/n);return Math.sqrt(frame.reduce((s,p)=>s+p.reduce((q,x,d)=>q+(x-center[d])**2,0),0)/n);};
  if(radialRms(snap.at(-1))>=radialRms(snap[0]))throw Error("Volumetric radius did not contract");
  const nodeVis=frames.flatMap((frame,k)=>frame.map((_,i)=>nodeVisibility(frame,i,phases[k]))),edgeVis=frames.flatMap((frame,k)=>kept.map(e=>edgeVisibility(frame,e,phases[k])));
  const maxStep=Math.max(...frames.slice(1).flatMap((frame,k)=>frame.map((p,i)=>Math.hypot(p[0]-frames[k][i][0],p[1]-frames[k][i][1]))));
  if(![...nodeVis,...edgeVis].every(x=>Number.isFinite(x)&&x>=.18&&x<=1))throw Error("Invalid visibility");
  const metrics={interpolation:"monotone cubic Hermite",occlusion:"projected overlap attenuation; no dynamic z-buffer",minimum_node_visibility:+Math.min(...nodeVis).toFixed(4),minimum_retained_edge_visibility:+Math.min(...edgeVis).toFixed(4),attenuated_node_samples:nodeVis.filter(x=>x<.999).length,attenuated_edge_samples:edgeVis.filter(x=>x<.999).length,maximum_projected_node_step:+maxStep.toFixed(3),layout_dimensions:3,projection_contraction_fraction:+(1-extent(final)/extent(frames[0])).toFixed(6),initial_distribution:"jittered Fibonacci sphere",model_rms_radius_initial:+radialRms(snap[0]).toFixed(3),model_rms_radius_final:+radialRms(snap.at(-1)).toFixed(3),depth_cues:{node_opacity:true,edge_opacity:true,edge_width:true,hub_illumination:true,orbital_reference:true},projection:"perspective",projection_samples:count,rotation_degrees:360,projection_initial_radius:+extent(frames[0]).toFixed(3),projection_minimum_phase_radius:+extent(final).toFixed(3),seed:71,repulsion_coefficient:repulsion,nodes:n,initial_edges:E.length,retained_edges:kept.length,removed_edges:removed.length,community_sizes:groups.map(g=>g.length),weighted_modularity:+q.toFixed(6),merges,layout_iterations:200,layout_snapshots:steps,mean_distance_to_community_center_initial:+spread(snap[0]).toFixed(3),mean_distance_to_community_center_final:+spread(snap.at(-1)).toFixed(3),connected:true,animation_tracks:tracks.length,cycle_seconds:cycle};
  return {svg,metrics};
}

function renderThemes(svg) {
  // One computed graph; theme conversion must not modify animation geometry.
  const dark=svg.replace('<style>.still', '<rect x="724" y="12" width="464" height="272" rx="12" fill="#0C202E" fill-opacity=".38" stroke="#42616E" stroke-opacity=".60"/>\n<style>.still')
    .replace("Academic navy banner with a synthetic weighted graph showing community detection and connectivity-preserving edge reduction, showing the author's name and research fields.", "Research profile banner with a rotating volumetric synthetic graph contracting into connected communities and expanding again.")
    .replace('width="1200" height="296" viewBox="0 0 1200 296"', 'width="1200" height="296" viewBox="0 0 1200 296" preserveAspectRatio="xMidYMid meet"')
    .replaceAll('stroke-width="1.15" opacity="0.68"', 'stroke-width="1.15" opacity="0.88"');
  const palette={
    "#10263A":"#F7FAFB","#172E3E":"#E5EEF0","#7F9AAB":"#66808D",
    "#A7C5C0":"#376D66","#AEC8C3":"#315C59","#F4F7F5":"#142D3B",
    "#76928E":"#557B76","#D2E0DE":"#294958","#A9BCBD":"#395965",
    "#82D6D6":"#006E77","#E6BC78":"#8B5409","#8CC7AF":"#267253",
    "#A8B9E0":"#465B93","#9AB6C4":"#657985","#A4BEC7":"#596F7C",
    "#0C202E":"#FFFFFF","#42616E":"#A1B5BC"
  };
  const light=dark.replace(/#[0-9A-Fa-f]{6}/g, hex=>palette[hex]||hex);
  const tracks=s=>[...s.matchAll(/<animate\b[^>]*\/>/g)].map(m=>m[0]);
  if(JSON.stringify(tracks(dark))!==JSON.stringify(tracks(light)))throw Error("Theme altered animation tracks");
  function luminance(hex){const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];}
  function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
  const report={};
  for(const [name,doc] of [["dark",dark],["light",light]]){
    const backgrounds=[...doc.matchAll(/<stop(?: offset="[^"]+")? stop-color="([^"]+)"/g)].map(m=>m[1]);
    const foregrounds=[...doc.matchAll(/<text\b[^>]* fill="([^"]+)"/g)].map(m=>m[1]);
    const minimum=Math.min(...foregrounds.flatMap(f=>backgrounds.map(b=>contrast(f,b))));
    if(minimum<4.5)throw Error(name+" text contrast below 4.5");
    report[name]={minimum_text_contrast_to_gradient_endpoints:+minimum.toFixed(3),animation_tracks:tracks(doc).length,viewBox:"0 0 1200 296"};
  }
  // Separate animation-free files for host-level reduced-motion selection.
  function staticTheme(doc) {
    const result=doc.replace(/<style>\.still[\s\S]*?<\/style>/,"")
      .replace(/<g class="motion">[\s\S]*?<\/g>/,"")
      .replace('<g class="still">','<g>')
      .replace("a rotating volumetric synthetic graph contracting into connected communities and expanding again","a condensed volumetric synthetic graph");
    if(/<(?:animate\w*|set)\b/.test(result)||result.includes('class="motion"')||!result.includes('<g>'))throw Error("Static theme failed");
    return result;
  }
  const staticDark=staticTheme(dark),staticLight=staticTheme(light);
  return {dark,light,staticDark,staticLight,report};
}

const base=readFileSync(new URL("../assets/scholarly-banner.svg",import.meta.url),"utf8");
const {svg,metrics}=generate(base);
const {dark,light,staticDark,staticLight,report}=renderThemes(svg);
writeFileSync(new URL("../assets/scholarly-banner-static.svg",import.meta.url),staticDark+"\n");
writeFileSync(new URL("../assets/scholarly-banner-static-light.svg",import.meta.url),staticLight+"\n");
writeFileSync(new URL("../assets/scholarly-banner-motion.svg",import.meta.url),dark+"\n");
writeFileSync(new URL("../assets/scholarly-banner-motion-light.svg",import.meta.url),light+"\n");
writeFileSync(new URL("../assets/network-theme-checks.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
writeFileSync(new URL("../assets/network-motion-metrics.json",import.meta.url),JSON.stringify(metrics,null,2)+"\n");
console.log(metrics);
