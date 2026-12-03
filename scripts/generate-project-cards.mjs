// Rebuild: node scripts/generate-project-cards.mjs
import {readFileSync,writeFileSync} from "node:fs";
function animateCard(name,base){
 const anim=(attr,values,dur)=>`<animate attributeName="${attr}" values="${values}" dur="${dur}s" calcMode="linear" repeatCount="indefinite"/>`;
 const dot=(path,dur,color="#E6BC78")=>`<circle r="4" fill="${color}" opacity="0">${anim("opacity","0;1;1;0",dur)}<animateMotion path="${path}" dur="${dur}s" repeatCount="indefinite"/></circle>`;
 let layer="";
 if(name==="cart-trace"){
   layer=`<g class="card-motion"><rect x="86" y="181" width="326" height="28" rx="4" fill="#82D6D6" opacity=".05">${anim("opacity",".05;.17;.05",8)}</rect><path d="M86 172V217" stroke="#E6BC78" stroke-width="1.5" opacity="0">${anim("opacity","0;.8;.8;0",8)}<animateTransform attributeName="transform" type="translate" values="0 0;326 0" dur="8s" repeatCount="indefinite"/></path>${dot("M86 195H412",8)}</g>`;
 } else if(name==="applied-network-science"){
   const a="M55 208Q100 155 160 180T278 200T400 174T475 205",b="M475 205Q370 230 278 200T55 208";
   layer=`<g class="card-motion">${dot(a,10,"#82D6D6")}${dot(b,10,"#E6BC78")}<circle cx="160" cy="180" r="7" fill="none" stroke="#82D6D6" opacity=".3">${anim("r","7;14;7",5)}${anim("opacity",".5;0;.5",5)}</circle><circle cx="400" cy="174" r="7" fill="none" stroke="#E6BC78" opacity=".3">${anim("r","7;14;7",5)}${anim("opacity",".5;0;.5",5)}</circle></g>`;
 } else if(name==="pauls-notes"){
   const a="M45 175C95 175 95 220 145 220S195 175 245 175S295 220 345 220S395 175 447 175",b="M45 220C95 220 95 175 145 175S195 220 245 220S295 175 345 175S395 220 447 220";
   layer=`<g class="card-motion">${dot(a,9,"#82D6D6")}${dot(b,9,"#E6BC78")}<g fill="none" stroke="#82D6D6" stroke-width="1.2" opacity=".15"><path d="M88 184V211M145 175V220M200 185V210M245 175V220M292 185V210M345 175V220M400 184V211"/>${anim("opacity",".15;.6;.15",9)}</g></g>`;
 } else if(name==="arch-notebook"){
   const pts=[[61,191],[144,168],[208,199],[174,223],[286,174],[365,207],[410,159],[455,179]],edges=[[0,1],[1,2],[2,4],[4,5],[5,7],[1,3],[3,4],[2,5],[4,6],[6,7],[5,6]];
   // Replace static graph only in animated asset; text stays identical.
   const phase=Array.from({length:25},(_,k)=>2*Math.PI*k/24);
   const pos=phase.map(t=>pts.map(([x,y],i)=>{const c=(1-Math.cos(t))/2,s=1-.20*c;return [+(263+(x-263)*s+3*Math.sin(t+i)*Math.sin(t/2)**2).toFixed(2),+(191+(y-191)*s+5*Math.cos(t+i)*Math.sin(t/2)**2).toFixed(2)]}));pos[24]=pos[0];
   const d=(a,b)=>pos.map(p=>`M${p[a][0]} ${p[a][1]}L${p[b][0]} ${p[b][1]}`).join(";");
   const lines=edges.map(([a,b])=>`<path d="M${pts[a][0]} ${pts[a][1]}L${pts[b][0]} ${pts[b][1]}" fill="none" stroke="#A6C5BF" stroke-width="1.6" opacity=".66">${anim("d",d(a,b),10)}</path>`).join("");
   const nodes=pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===4?8:5.5}" fill="#132A3A" stroke="#C7DAD6" stroke-width="2">${anim("cx",pos.map(p=>p[i][0]).join(";"),10)}${anim("cy",pos.map(p=>p[i][1]).join(";"),10)}</circle>`).join("");
   const start=base.indexOf('<g stroke="#A6C5BF"'); if(start<0)throw Error("missing graph");
   base=base.slice(0,start)+base.slice(start,base.lastIndexOf("</svg>")).replace(/^/,'<g class="card-still">')+"</g>\n</svg>";
   layer=`<g class="card-motion">${lines}${nodes}</g>`;
 }else throw Error("unknown card");
 const style=`<style>@media(prefers-reduced-motion:reduce){.card-motion{display:none}.card-still{display:inline}}${name==="arch-notebook"?".card-still{display:none}@media(prefers-reduced-motion:reduce){.card-still{display:inline}}":""}</style>`;
 return base.replace("</svg>",style+layer+"\n</svg>");
}
for(const name of ["cart-trace","applied-network-science","pauls-notes","arch-notebook"]){const root=new URL("../assets/projects/",import.meta.url);const base=readFileSync(new URL(name+".svg",root),"utf8");writeFileSync(new URL(name+"-motion.svg",root),animateCard(name,base));}
