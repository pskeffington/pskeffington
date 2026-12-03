// Rebuild: node scripts/generate-project-cards.mjs
import {readFileSync,writeFileSync} from "node:fs";
function subjectScene(name,motion){
 const C={dim:"#385460",muted:"#9FB8B7",ink:"#C7DAD6",teal:"#82D6D6",gold:"#E6BC78",bg:"#132A3A"};
 const anim=(attr,values,dur=12)=>motion?`<animate attributeName="${attr}" values="${values}" dur="${dur}s" repeatCount="indefinite" calcMode="linear"/>`:"";
 const line=(a,b,stroke=C.dim,width=1.5,opacity=1,extra="")=>`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round">${extra}</path>`;
 const label=(x,y,s,fill=C.muted,anchor="start")=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-family="Arial,Helvetica,sans-serif" font-size="13">${s}</text>`;
 const node=(x,y,r=4,fill=C.bg,stroke=C.ink,extra="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5">${extra}</circle>`;
 const rect=(x,y,w,h,fill=C.bg,stroke=C.dim,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="${stroke}">${extra}</rect>`;
 if(name==="applied-network-science"){
  // Illustrative weighted airport graph. Compute shortest path, not an operational flight plan.
  const pts=[[49,193],[145,174],[145,215],[270,174],[270,215],[382,193],[479,193]],edges=[[0,1,4],[0,2,2],[1,3,3],[2,3,7],[2,4,2],[3,5,4],[4,5,3],[3,4,5],[5,6,2],[4,6,9]];
  const dist=Array(pts.length).fill(Infinity),prev=Array(pts.length).fill(-1),seen=new Set();dist[0]=0;
  while(seen.size<pts.length){const u=dist.reduce((best,d,i)=>!seen.has(i)&&(best<0||d<dist[best])?i:best,-1);if(u<0||!Number.isFinite(dist[u]))break;seen.add(u);for(const [a,b,w] of edges){const v=a===u?b:b===u?a:-1;if(v>=0&&dist[u]+w<dist[v]){dist[v]=dist[u]+w;prev[v]=u;}}}
  const route=[];for(let u=6;u>=0;u=prev[u])route.unshift(u);
  if(route[0]!==0||dist[6]!==9)throw Error("Shortest-path fixture changed");
  const path=route.map((i,k)=>`${k?"L":"M"}${pts[i].join(" ")}`).join("");
  const base=edges.map(([a,b])=>line(pts[a],pts[b],C.muted,1.2,.48)).join("");
  const active=route.slice(1).map((b,k)=>{const a=route[k];return line(pts[a],pts[b],C.teal,2.5,motion?.25:1,anim("opacity","0;.18;1;1;.18;0"));}).join("");
  const aircraft=motion?`<path d="M-8 0L-1 -2L3 -8L5 -8L3 -2L11 0L3 2L5 8L3 8L-1 2Z" fill="${C.gold}" opacity="0"><animateMotion path="${path}" rotate="auto" dur="12s" repeatCount="indefinite"/>${anim("opacity","0;1;1;1;0")}</path>`:"";
  return `<g id="subject-graphic">${base}${active}${pts.map(([x,y],i)=>node(x,y,i===0||i===6?5.5:4,route.includes(i)?C.bg:C.dim,route.includes(i)?C.teal:C.ink)).join("")}${aircraft}${label(38,231,"Weighted graph")}${label(490,231,"Shortest path · synthetic",C.ink,"end")}</g>`;
 }
 if(name==="pauls-notes"){
  // Synthetic paired specimen expression, not patient data or measured effect.
  const pairs=[[197,179],[210,187],[188,176],[202,199],[212,184],[196,191]];
  const plot= pairs.map(([a,b],i)=>{const x1=225+(i%3-1)*5,x2=394+(i%3-1)*5;return line([x1,a],[x2,b],C.muted,1.1,.48)+node(x1,a,2.7,C.teal,C.teal)+node(x2,b,2.7,C.gold,C.gold);}).join("");
  const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length,ma=mean(pairs.map(p=>p[0])),mb=mean(pairs.map(p=>p[1]));
  const helix=`<g transform="translate(42 166)" fill="none" stroke-width="1.6"><path d="M0 0C58 0 0 50 58 50M58 0C0 0 58 50 0 50" stroke="${C.teal}"/><path d="M15 8H43M22 17H36M22 33H36M15 42H43" stroke="${C.muted}"/></g>`;
  const arrows=line([112,192],[182,192],C.muted,1.5,.7)+`<path d="M177 187L183 192L177 197" fill="none" stroke="${C.muted}"/>`;
  const meanPath=line([225,ma],[394,mb],C.ink,2.5,.9,anim("opacity",".3;.3;1;1;.3;.3"));
  const scan=motion?`<rect x="208" y="167" width="26" height="51" rx="4" fill="${C.teal}" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;0 0;169 0;169 0;0 0" dur="12s" repeatCount="indefinite"/>${anim("opacity","0;.17;.17;0;0")}</rect>`:"";
  return `<g id="subject-graphic">${helix}${arrows}${line([205,216],[429,216])}${line([205,167],[205,216])}${plot}${meanPath}${scan}${label(70,231,"Genomics",C.muted,"middle")}${label(225,231,"Normal",C.teal,"middle")}${label(394,231,"Tumor",C.gold,"middle")}${label(489,160,"Paired · synthetic",C.muted,"end")}</g>`;
 }
 if(name==="arch-notebook"){
  const stages=[{x:40,w:92,name:"Source SQL"},{x:174,w:96,name:"Snapshots"},{x:314,w:176,name:"Evidence graph"}];
  const db=`<g fill="${C.bg}" stroke="${C.teal}" stroke-width="1.5"><path d="M51 175V207C51 220 121 220 121 207V175"/><ellipse cx="86" cy="175" rx="35" ry="9"/><path d="M51 191C51 204 121 204 121 191" fill="none"/></g>`;
  const snapshots=rect(179,170,75,30,C.bg,C.muted)+rect(190,180,75,30,C.bg,C.teal)+label(216,190,"A",C.muted,"middle")+label(240,202,"B",C.ink,"middle");
  const nodes=[[332,185],[382,169],[400,207],[476,184]];
  const lines=line(nodes[0],nodes[1],C.muted,1.6,.8)+line(nodes[0],nodes[2],C.muted,1.6,.8)+line(nodes[1],nodes[2],C.muted,1.6,.8)+line(nodes[2],nodes[3],C.gold,2,motion?.25:1,anim("opacity",".25;.25;.25;1;1;.25"));
  const flow=motion?`<circle r="3.8" fill="${C.teal}" opacity="0"><animateMotion path="M132 192H174" dur="12s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.1;.35;1" calcMode="linear"/>${anim("opacity","0;1;0;0;0")}</circle><circle r="3.8" fill="${C.gold}" opacity="0"><animateMotion path="M270 192H314" dur="12s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.4;.65;1" calcMode="linear"/>${anim("opacity","0;0;1;1;0;0")}</circle>`:"";
  return `<g id="subject-graphic">${db}${snapshots}${line([132,192],[174,192],C.muted,1.4,.7)}${line([270,192],[314,192],C.muted,1.4,.7)}${lines}${nodes.map(([x,y],i)=>node(x,y,5,C.bg,i===3?C.gold:C.ink)).join("")}${flow}${stages.map(s=>label(s.x+s.w/2,231,s.name,C.muted,"middle")).join("")}${label(489,160,"Δ relationship",C.gold,"end")}</g>`;
 }
 throw Error("Unknown subject");
}
function renderSubject(name,base,motion){
 const marker='<path d="M29 149H498" stroke="#385460" stroke-width="1"/>';
 const i=base.indexOf(marker);if(i<0)throw Error("Missing card separator");
 return base.slice(0,i+marker.length)+"\n"+subjectScene(name,motion)+"\n</svg>";
}
function animateCard(name,base){
 const anim=(attr,values,dur)=>`<animate attributeName="${attr}" values="${values}" dur="${dur}s" calcMode="linear" repeatCount="indefinite"/>`;
 const dot=(path,dur,color="#E6BC78")=>`<circle r="4" fill="${color}" opacity="0">${anim("opacity","0;1;1;0",dur)}<animateMotion path="${path}" dur="${dur}s" repeatCount="indefinite"/></circle>`;
 let layer="";
 if(name==="cart-trace"){
   layer=`<g class="card-motion"><rect x="86" y="181" width="326" height="28" rx="4" fill="#82D6D6" opacity=".05">${anim("opacity",".05;.17;.05",8)}</rect><path d="M86 172V217" stroke="#E6BC78" stroke-width="1.5" opacity="0">${anim("opacity","0;.8;.8;0",8)}<animateTransform attributeName="transform" type="translate" values="0 0;326 0" dur="8s" repeatCount="indefinite"/></path>${dot("M86 195H412",8)}</g>`;
 } else if(["applied-network-science","pauls-notes","arch-notebook"].includes(name)){
   return renderSubject(name,base,true);
 }else throw Error("unknown card");
 const style=`<style>@media(prefers-reduced-motion:reduce){.card-motion{display:none}.card-still{display:inline}}${name==="arch-notebook"?".card-still{display:none}@media(prefers-reduced-motion:reduce){.card-still{display:inline}}":""}</style>`;
 return base.replace("</svg>",style+layer+"\n</svg>");
}
for(const name of ["cart-trace","applied-network-science","pauls-notes","arch-notebook"]){const root=new URL("../assets/projects/",import.meta.url);const base=readFileSync(new URL(name+".svg",root),"utf8");writeFileSync(new URL(name+"-motion.svg",root),animateCard(name,base));}

function lightTheme(svg){
 const palette={"#132A3A":"#F7FAFB","#385460":"#91A9B4","#A6C5BF":"#376D66","#9FB8B7":"#3E6064","#F1F6F4":"#142D3B","#C7DAD6":"#294958","#82D6D6":"#006E77","#E6BC78":"#8B5409","#254F59":"#CFDFE0","#356B6B":"#B5D0CF","#477E75":"#A1C5BB"};
 return svg.replace(/#[0-9A-Fa-f]{6}/g,x=>palette[x]||x);
}
function workflow(motion){
 const stages=[["Question","Define aim"],["Study design","Choose estimand"],["Provenance","Trace sources"],["Analysis","Fit methods"],["Validation","Check assumptions"],["Interpretation","Report uncertainty"]];
 const x=i=>32+i*166;const cy=68;
 const animate=(attribute,values)=>motion?`<animate attributeName="${attribute}" values="${values.join(";")}" dur="18s" repeatCount="indefinite" calcMode="linear"/>`:"";
 const pulses=i=>Array.from({length:13},(_,k)=>{const j=k===12?0:k;return j===2*i?1:j===(2*i+1)%12?.65:.15});
 const cards=stages.map(([title,sub],i)=>`<g><rect x="${x(i)}" y="40" width="146" height="68" rx="8" fill="#132A3A" stroke="#385460" stroke-width="1.5"/><rect x="${x(i)}" y="40" width="146" height="68" rx="8" fill="none" stroke="#82D6D6" stroke-width="2" opacity="${motion?.15:.65}">${animate("opacity",pulses(i))}</rect><circle cx="${x(i)+14}" cy="53" r="3" fill="#E6BC78" opacity="${motion?.15:.8}">${animate("opacity",pulses(i))}</circle><text x="${x(i)+73}" y="72" font-family="Arial,Helvetica,sans-serif" font-size="15" text-anchor="middle" fill="#F1F6F4">${title}</text><text x="${x(i)+73}" y="91" font-family="Arial,Helvetica,sans-serif" font-size="11.5" text-anchor="middle" fill="#9FB8B7">${sub}</text></g>`).join("");
 const links=stages.slice(0,-1).map((_,i)=>`<path d="M${x(i)+146} ${cy}H${x(i+1)-3}m-5 -4l5 4 -5 4" fill="none" stroke="#9FB8B7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="146" viewBox="0 0 1040 146" role="img" aria-labelledby="title desc"><title id="title">Reproducible research workflow</title><desc id="desc">Research question, study design, data provenance, analysis, validation and interpretation. Findings can inform revised questions.</desc><rect x="1" y="1" width="1038" height="144" rx="13" fill="#132A3A" stroke="#385460" stroke-width="2"/><text x="32" y="23" fill="#9FB8B7" font-family="Arial,Helvetica,sans-serif" font-size="12" letter-spacing="2">REPRODUCIBLE RESEARCH / SIX STAGES</text>${links}${cards}<path d="M935 109V124H105V111m-4 5l4 -5 4 5" stroke="#9FB8B7" stroke-width="1.2" opacity=".8" fill="none" stroke-dasharray="4 5"/><rect x="420" y="115" width="200" height="19" rx="5" fill="#132A3A"/><text x="520" y="128" text-anchor="middle" font-size="11" font-family="Arial,Helvetica,sans-serif" fill="#9FB8B7">Refine question from evidence</text></svg>\n`;
}
const root=new URL("../assets/",import.meta.url);
for(const name of ["applied-network-science","pauls-notes","arch-notebook"]){for(const suffix of ["","-motion"]){const base=readFileSync(new URL("projects/"+name+suffix+".svg",root),"utf8");writeFileSync(new URL("projects/"+name+suffix+"-light.svg",root),lightTheme(base));}}
for(const motion of [false,true]){const base=workflow(motion),name="research-workflow"+(motion?"-motion":"");writeFileSync(new URL(name+".svg",root),base);writeFileSync(new URL(name+"-light.svg",root),lightTheme(base));}
