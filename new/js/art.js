"use strict";
/* Everything that is drawn: Hershel the deer, the rock that blocks the road,
   the scenery, and the small pictures (ICONS, from src/build.py). */
function ic(n,cls){return '<svg class="ic '+(cls||"")+'" viewBox="0 0 32 32" aria-hidden="true">'+(ICONS[n]||"")+"</svg>";}

/* Hershel. mood: smile, cheer, think, oops, wow. grow: 0-7, how many leaves
   his antlers have, one more for every part of the road he has finished.
   wear: a list of things from his closet. */
function deer(o){
  o=o||{};const m=o.mood||"smile",g=o.grow||0,w=o.wear||[],has=x=>w.indexOf(x)>=0;
  const F="#d98a4b",D="#b96a30",L="#fbe6cd",K="#4a2c18",A="#8a5a34";
  const leaf=(x,y,r,n)=>g>=n?'<g transform="translate('+x+" "+y+") rotate("+r+')"><path d="M0 0C-7 -5 -7 -15 0 -20C7 -15 7 -5 0 0Z" fill="#48b95a"/><path d="M0 -1V-15" stroke="#2e9444" stroke-width="1.6" stroke-linecap="round"/></g>':"";
  const ant='<g fill="none" stroke="'+A+'" stroke-width="7.5" stroke-linecap="round"><path d="M80 52C74 40 66 34 64 14"/><path d="M69 34C62 31 56 28 53 20"/><path d="M120 52C126 40 134 34 136 14"/><path d="M131 34C138 31 144 28 147 20"/></g>'+
    leaf(64,14,-6,1)+leaf(136,14,6,2)+leaf(53,20,-38,3)+leaf(147,20,38,4)+leaf(74,42,-70,5)+leaf(126,42,70,6)+leaf(66,26,42,7);
  const eye=(x)=>m==="cheer"?'<path d="M'+(x-9)+' 92Q'+x+' 80 '+(x+9)+' 92" fill="none" stroke="'+K+'" stroke-width="5" stroke-linecap="round"/>':
    '<ellipse cx="'+x+'" cy="90" rx="8.5" ry="'+(m==="wow"?12:10.5)+'" fill="'+K+'"/><circle cx="'+(x+(m==="think"?4:3))+'" cy="'+(m==="think"?84:86)+'" r="3.4" fill="#fff"/><circle cx="'+(x-3)+'" cy="94" r="1.8" fill="#fff" opacity=".7"/>';
  const brow=m==="oops"?'<path d="M66 74L80 70M134 74L120 70" stroke="'+D+'" stroke-width="4" stroke-linecap="round"/>':m==="think"?'<path d="M66 72Q74 66 82 71" fill="none" stroke="'+D+'" stroke-width="4" stroke-linecap="round"/>':"";
  const mouth={smile:'<path d="M90 121Q100 130 110 121" fill="none" stroke="'+K+'" stroke-width="4" stroke-linecap="round"/>',
    cheer:'<path d="M87 119Q100 142 113 119Z" fill="#7a2a2a" stroke="'+K+'" stroke-width="3" stroke-linejoin="round"/><path d="M93 130Q100 126 107 130Q101 136 93 130Z" fill="#ff8d8d"/>',
    think:'<path d="M93 124Q101 121 108 125" fill="none" stroke="'+K+'" stroke-width="4" stroke-linecap="round"/>',
    oops:'<path d="M91 127Q100 118 109 127" fill="none" stroke="'+K+'" stroke-width="4" stroke-linecap="round"/>',
    wow:'<ellipse cx="100" cy="125" rx="6" ry="7.5" fill="#7a2a2a"/>'}[m];
  const arm=m==="cheer"?'<path d="M68 158C54 150 46 138 44 126" stroke="'+F+'" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M132 158C146 150 154 138 156 126" stroke="'+F+'" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="43.500" cy="122" r="8" fill="'+K+'"/><circle cx="156.500" cy="122" r="8" fill="'+K+'"/>':
    m==="think"?'<path d="M132 162C146 158 142 144 126 140" stroke="'+F+'" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="122" cy="139" r="7.500" fill="'+K+'"/>':"";
  return '<svg class="deer '+(o.cls||"")+'" viewBox="24 -10 152 232" aria-hidden="true">'+
    '<ellipse cx="100" cy="214" rx="50" ry="7" fill="#000" opacity=".1"/>'+
    (has("pack")?'<rect x="54" y="142" width="92" height="56" rx="20" fill="#2f7fd6"/><rect x="54" y="142" width="92" height="22" rx="11" fill="#2469b5"/>':"")+
    '<path d="M136 184C152 180 156 168 150 162C142 160 134 168 130 178Z" fill="'+L+'"/>'+
    '<path d="M62 176C60 150 78 138 100 138S140 150 138 176C138 200 124 210 100 210S62 200 62 176Z" fill="'+F+'"/>'+
    '<path d="M80 180C80 162 88 154 100 154S120 162 120 180S112 206 100 206S80 198 80 180Z" fill="'+L+'"/>'+
    '<g fill="'+L+'" opacity=".9"><circle cx="71" cy="168" r="3.500"/><circle cx="69" cy="182" r="3"/><circle cx="130" cy="168" r="3.500"/><circle cx="131" cy="183" r="3"/></g>'+
    '<path d="M74 196V209M126 196V209" stroke="'+D+'" stroke-width="17" stroke-linecap="round"/><path d="M74 209V212M126 209V212" stroke="'+K+'" stroke-width="17" stroke-linecap="round"/>'+
    (has("pack")?'<path d="M76 144C72 158 72 170 76 184M124 144C128 158 128 170 124 184" fill="none" stroke="#2469b5" stroke-width="7" stroke-linecap="round"/>':"")+
    ant+
    '<path d="M60 74C42 60 30 62 28 68C32 84 46 92 62 90Z" fill="'+F+'"/><path d="M56 76C46 69 38 68 36 71C39 80 48 85 58 84Z" fill="#f3b9a0"/>'+
    '<path d="M140 74C158 60 170 62 172 68C168 84 154 92 138 90Z" fill="'+F+'"/><path d="M144 76C154 69 162 68 164 71C161 80 152 85 142 84Z" fill="#f3b9a0"/>'+
    '<path d="M54 90C54 62 74 46 100 46S146 62 146 90C146 122 126 144 100 144S54 122 54 90Z" fill="'+F+'"/>'+
    '<path d="M100 46C92 46 88 60 90 72C92 82 108 82 110 72C112 60 108 46 100 46Z" fill="'+D+'" opacity=".45"/>'+
    '<path d="M72 118C72 103 84 98 100 98S128 103 128 118C128 134 116 143 100 143S72 134 72 118Z" fill="'+L+'"/>'+
    eye(76)+eye(124)+brow+'<path d="M90 106C90 101 95 100 100 100S110 101 110 106S104 114 100 114S90 111 90 106Z" fill="'+K+'"/><ellipse cx="97" cy="104" rx="3" ry="1.600" fill="#fff" opacity=".55"/>'+mouth+
    '<ellipse cx="63" cy="108" rx="7" ry="4.500" fill="#f58b6c" opacity=".5"/><ellipse cx="137" cy="108" rx="7" ry="4.500" fill="#f58b6c" opacity=".5"/>'+arm+
    (has("glasses")?'<g fill="#fff" fill-opacity=".25" stroke="#24324a" stroke-width="4.500"><circle cx="76" cy="90" r="16"/><circle cx="124" cy="90" r="16"/><path d="M92 88Q100 83 108 88" fill="none"/></g>':"")+
    (has("scarf")||has("gold")?'<path d="M68 142C80 154 120 154 132 142C137 150 134 158 126 161C108 168 90 168 74 161C66 158 63 150 68 142Z" fill="'+(has("gold")?"#f5b921":"#e5484d")+'"/><path d="M112 158L124 192L108 194L101 162Z" fill="'+(has("gold")?"#d99a0b":"#c2353a")+'"/>':"")+
    (has("tie")?'<path d="M100 150L82 142V160ZM100 150L118 142V160Z" fill="#7a5cf0"/><circle cx="100" cy="151" r="5.500" fill="#5b3fd0"/>':"")+
    (has("medal")?'<path d="M86 146L100 170L114 146" fill="none" stroke="#2f7fd6" stroke-width="6"/><circle cx="100" cy="176" r="12" fill="#f5b921" stroke="#d99a0b" stroke-width="3"/><path d="M100 168l2.600 5 5.600.8-4 4 .9 5.600-5.100-2.600-5.100 2.600.9-5.600-4-4 5.600-.8z" fill="#fff"/>':"")+
    (has("stick")?'<path d="M158 212L150 120" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><path d="M150 122C147 108 160 102 165 112" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/>':"")+
    (has("lamp")?'<g transform="translate(30 156)"><path d="M10 0Q20 -14 30 0" fill="none" stroke="#5b4636" stroke-width="4"/><rect x="6" y="0" width="28" height="8" rx="3" fill="#5b4636"/><rect x="8" y="8" width="24" height="30" rx="4" fill="#ffd866"/><path d="M20 14C26 22 26 32 20 33S14 22 20 14Z" fill="#ff8a1f"/><rect x="5" y="38" width="30" height="8" rx="3" fill="#5b4636"/></g>':"")+
    "</svg>";
}

/* The Big Boss: a rock that sits on the road. hit 0-1 is how broken it is. */
function rock(hit,o){
  o=o||{};const c=o.c||"#8b93a7",mad=hit<.5,cr=[];
  const P=["M112 44L104 66L118 80L108 98","M56 74L74 84L70 102","M150 88L134 98L142 116L130 128","M88 40L92 56L82 66","M44 118L62 122L70 140","M120 150L126 134L144 136","M96 100L100 120L88 134L96 152"];
  P.forEach((d,i)=>{if(hit>(i+.5)/P.length*.98)cr.push('<path d="'+d+'"/>');});
  return '<svg class="rock '+(o.cls||"")+'" viewBox="0 0 200 180" aria-hidden="true"><ellipse cx="100" cy="168" rx="84" ry="9" fill="#000" opacity=".12"/>'+
    (hit>=1?'<g fill="'+c+'"><path d="M20 166L34 136L62 132L74 166Z"/><path d="M82 166L92 146L118 142L128 166Z"/><path d="M134 166L142 128L170 134L184 166Z"/></g><g fill="#fff" opacity=".22"><path d="M34 136L62 132L56 144L36 148Z"/><path d="M142 128L170 134L160 144L144 142Z"/></g>':
    '<path d="M22 160C10 128 20 96 40 74C52 48 78 26 108 30C142 32 164 54 172 84C188 112 190 142 178 160C160 172 40 172 22 160Z" fill="'+c+'"/>'+
    '<path d="M40 74C52 48 78 26 108 30C126 31 141 38 152 50C128 44 104 48 86 62C68 74 58 92 52 112C42 104 38 88 40 74Z" fill="#fff" opacity=".25"/>'+
    '<path d="M178 160C160 172 40 172 22 160C20 154 18 149 18 144C60 158 140 158 184 140C184 148 182 154 178 160Z" fill="#000" opacity=".16"/>'+
    '<g stroke="#2c3345" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75">'+cr.join("")+"</g>"+
    (mad?'<path d="M62 86L86 96M138 86L114 96" stroke="#2c3345" stroke-width="7" stroke-linecap="round"/>':'<path d="M64 94L86 88M136 94L114 88" stroke="#2c3345" stroke-width="6" stroke-linecap="round"/>')+
    '<circle cx="78" cy="106" r="11" fill="#fff"/><circle cx="122" cy="106" r="11" fill="#fff"/><circle cx="'+(mad?80:78)+'" cy="107" r="5.500" fill="#2c3345"/><circle cx="'+(mad?120:122)+'" cy="107" r="5.500" fill="#2c3345"/>'+
    (mad?'<path d="M80 136Q100 124 120 136" fill="none" stroke="#2c3345" stroke-width="6" stroke-linecap="round"/>':'<ellipse cx="100" cy="136" rx="9" ry="8" fill="#2c3345"/>'))+"</svg>";
}

/* the strip of country at the top of each part of the road */
const SCENES=[
  ["sunflower","herb","tulip","seedling"],
  ["deciduous-tree","evergreen-tree","mushroom","deciduous-tree"],
  ["house","hammer-and-wrench","brick","wood"],
  ["tent","tent","palm-tree","camping"],
  ["stop-sign","rock","evergreen-tree","stop-sign"],
  ["building-construction","castle","brick","house"],
  ["mountain","sparkles","evergreen-tree","mountain"]];
function scene(u,c){
  const S=SCENES[u],at=[[60,34,96],[262,70,62],[676,58,72],[850,26,104]];
  return '<svg class="scene" viewBox="0 0 1000 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+
    '<circle cx="'+(180+u*105)+'" cy="52" r="26" fill="#ffd451"/>'+
    '<g fill="#fff" opacity=".85"><path d="M420 44q6-18 24-14q10-14 26-4q18-2 18 14q0 10-12 10h-46q-12 0-10-6z"/><path d="M800 34q4-12 17-9q7-10 18-3q13-1 13 10q0 7-9 7h-32q-9 0-7-5z"/></g>'+
    '<path d="M0 126C120 70 240 72 360 118S620 158 740 104S930 78 1000 104V190H0Z" fill="'+c+'" opacity=".22"/>'+
    at.map((p,i)=>'<svg x="'+p[0]+'" y="'+(p[1]+(i%2?14:6))+'" width="'+p[2]+'" height="'+p[2]+'" viewBox="0 0 32 32">'+(ICONS[S[i]]||"")+"</svg>").join("")+
    '<path d="M0 142C160 112 300 122 460 142S800 164 1000 124V190H0Z" fill="'+c+'" opacity=".42"/>'+
    '<path d="M0 166C200 142 420 152 560 164S860 172 1000 156V190H0Z" fill="'+c+'"/></svg>';
}
