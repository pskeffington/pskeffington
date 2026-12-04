// Regenerate profile display edition from existing local SVGs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = new URL('../assets/', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('website-theme.json', root), 'utf8'));
function luminance(hex) { return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0); }
function contrast(a,b) {const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const report=[];
for (const asset of manifest.files) {
  const svg=readFileSync(new URL(asset,root),'utf8');
  const isLight=asset.endsWith('-light.svg'),palette=isLight?manifest.light:manifest.dark;
  const result=svg.replace(/#[0-9A-Fa-f]{6}\\b/g,hex=>{if(!(hex in palette))throw Error('Unmapped color '+asset+' '+hex);return palette[hex];});
  const strip=s=>s.replace(/#[0-9A-Fa-f]{6}\\b/g,'#COLOR');
  if(strip(svg)!==strip(result))throw Error('Geometry changed: '+asset);
  const textColors=[...result.matchAll(/<text\\b[^>]*fill="(#[A-Fa-f0-9]{6})"/g)].map(m=>m[1]);
  const backgrounds=asset.startsWith('scholarly')?(isLight?['#F0F5F0','#E3EEE5']:['#070D10','#0A1415']):(isLight?['#F0F5F0']:['#0D191B']);
  const min=Math.min(...textColors.flatMap(f=>backgrounds.map(b=>contrast(f,b))));
  if(!Number.isFinite(min)||min<4.5)throw Error('Text contrast failed: '+asset);
  const dest=new URL('website-theme/'+asset,root);
  mkdirSync(dirname(fileURLToPath(dest)),{recursive:true});
  writeFileSync(dest,result);
  report.push({asset,minimumTextContrast:+min.toFixed(3),geometryIdentical:true});
}
writeFileSync(new URL('website-theme-checks.json',root),JSON.stringify(report,null,2)+'\\n');
console.log('Verified '+report.length+' profile artwork variants; original geometry preserved.');
