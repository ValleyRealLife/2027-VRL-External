// MENA MAP: draws Assets/Images/MenaMap.svg, the dot-grid map in the Global
// Partners page's Middle East & North Africa pop-up
// (Assets/Lava/OutreachGlobalPartners.lava). Land as theme-green dots; the
// countries in HIGHLIGHT darker. For now the whole region (no specific
// countries: the work there isn't public).
//
// Run (needs world-atlas@2, d3-geo@3, topojson-client@3 on NODE_PATH or in
// a node_modules beside it; the theme itself has no node_modules):
//   node tools/mena-map.mjs            (writes Assets/Images/MenaMap.svg)
// Then bump ?v= on the <img> in OutreachGlobalPartners.lava (assets are
// cached for a year). Names are Natural Earth's (world-atlas), e.g.
// 'W. Sahara', 'United Arab Emirates'.
import fs from 'node:fs';
import { geoMercator, geoContains, geoBounds } from 'd3-geo';
import { feature } from 'topojson-client';
const topo = JSON.parse(fs.readFileSync(new URL(import.meta.resolve('world-atlas/countries-50m.json')),'utf8'));
const countries = feature(topo, topo.objects.countries).features;
const HIGHLIGHT = new Set(['Morocco','W. Sahara','Algeria','Tunisia','Libya','Egypt','Israel','Palestine','Lebanon','Syria','Jordan','Iraq','Iran','Saudi Arabia','Yemen','Oman','United Arab Emirates','Qatar','Bahrain','Kuwait']);
const found = countries.filter(c=>HIGHLIGHT.has(c.properties.name)).map(c=>c.properties.name);
console.error('matched', found.length, [...HIGHLIGHT].filter(n=>!found.includes(n)));
// oklch -> hex
function oklch(L,C,h){const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180);
 const l_=L+0.3963377774*a+0.2158037573*b, m_=L-0.1055613458*a-0.0638541728*b, s_=L-0.0894841775*a-1.2914855480*b;
 const l=l_**3,m=m_**3,s=s_**3;
 let r=4.0767416621*l-3.3077115913*m+0.2309699292*s, g=-1.2684380046*l+2.6097574011*m-0.3413193965*s, bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s;
 const f=x=>{x=Math.max(0,Math.min(1,x));x=x<=0.0031308?12.92*x:1.055*x**(1/2.4)-0.055;return Math.round(x*255).toString(16).padStart(2,'0')};
 return '#'+f(r)+f(g)+f(bb);}
const W=1600,H=900, step=15, rad=4.6;
const box={type:'MultiPoint',coordinates:[[-18,6],[64,6],[64,44],[-18,44]]};
const proj=geoMercator().fitExtent([[40,30],[W-40,H-30]], box);
const withB=countries.map(c=>({c,b:geoBounds(c),mena:HIGHLIGHT.has(c.properties.name)}));
const land=[], hi=[];
for(let y=step/2;y<H;y+=step) for(let x=step/2;x<W;x+=step){
  const [lon,lat]=proj.invert([x,y]);
  for(const {c,b,mena} of withB){
    if(lon<b[0][0]-1||lon>b[1][0]+1||lat<b[0][1]-1||lat>b[1][1]+1) continue;
    if(geoContains(c,[lon,lat])){ (mena?hi:land).push([x,y]); break; }
  }
}
const bg1=oklch(0.980,0.025,124), bg2=oklch(0.950,0.060,124), other=oklch(0.860,0.190,124), menaC=oklch(0.550,0.140,124);
const dots=(pts)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${rad}"/>`).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Map of the Middle East and North Africa">
<defs><radialGradient id="bg" cx="70%" cy="25%" r="90%"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g fill="${other}" fill-opacity="0.55">${dots(land)}</g>
<g fill="${menaC}">${dots(hi)}</g>
</svg>`;
fs.writeFileSync(new URL('../Assets/Images/MenaMap.svg', import.meta.url), svg);
console.error('land',land.length,'mena',hi.length,'bytes',svg.length, {bg1,bg2,other,menaC});
