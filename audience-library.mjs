import {SEASONS} from './season-data.mjs';
export const AUDIENCE_GROUPS=[{id:'male-young',gender:'male',ageBand:'young',age:'22–27岁',label:'青年男士'},{id:'male-mature',gender:'male',ageBand:'mature',age:'38–45岁',label:'成熟男士'},{id:'male-senior',gender:'male',ageBand:'senior',age:'58–65岁',label:'熟龄男士'},{id:'female-mature',gender:'female',ageBand:'mature',age:'38–45岁',label:'成熟女士'},{id:'female-senior',gender:'female',ageBand:'senior',age:'58–65岁',label:'熟龄女士'}];
const hairRows=[
 ['short-side','侧分利落短发','short','straight','side','side',.15,.65,.15,.55,'low'],
 ['short-curtain','轻八字短发','short','straight','curtain','center',.35,.25,.3,.35,'medium'],
 ['short-wave','柔和纹理短卷','short','wavy','side','side',.5,.3,.4,.15,'medium'],
 ['short-curl','自然短卷发','short','curly','none','side',.4,.5,.35,.1,'low'],
 ['medium-side','侧分顺直中长发','medium','straight','side','side',.3,.3,.45,.45,'low'],
 ['medium-curtain','八字刘海中长波浪','medium','wavy','curtain','center',.6,.15,.7,.15,'medium'],
 ['medium-wave','柔软脸周中卷','medium','curly','side','side',.7,.2,.75,.1,'medium'],
 ['medium-center','露额低层次中长发','medium','straight','none','center',.25,.2,.4,.5,'low'],
 ['long-center','中分顺直过肩长发','long','straight','none','center',.2,.15,.4,.6,'low'],
 ['long-wave','八字刘海松弛长波浪','long','wavy','curtain','center',.6,.25,.65,.15,'medium'],
 ['long-curl','侧分自然长卷','long','curly','side','side',.7,.3,.8,.1,'medium'],
 ['long-pony','侧碎发低马尾','long','straight','side','side',.2,.25,.2,.3,'low','pony'],
];
const makeupRows=[
 {id:'warm',name:'暖调自然气色',lip:'#b98c7c',cheek:'#d2aa97',shadow:'#a18b77',warmth:.6,depth:-.2,clarity:-.6},
 {id:'cool',name:'冷调清透修饰',lip:'#ab8290',cheek:'#c5a4b2',shadow:'#958991',warmth:-.7,depth:-.1,clarity:-.6},
 {id:'neutral',name:'中性柔和修饰',lip:'#b18c88',cheek:'#ccaaa1',shadow:'#a09287',warmth:0,depth:0,clarity:-.4},
 {id:'defined',name:'眉眼清晰修饰',lip:'#a17c7c',cheek:'#bb9998',shadow:'#82777b',warmth:-.3,depth:.3,clarity:.1},
];
const outfitRows=[
 {key:'shirt',name:'棉衬衫直筒长裤',top:'casual-shirt',bottom:'trousers',neck:'collar',line:.7,waist:.65,styleTags:['work','casual','minimal'],fitTags:['vertical','waist'],palette:1,neutral:2},
 {key:'knit',name:'柔和针织日常搭配',top:'knit',bottom:'trousers',neck:'round',line:.35,waist:.5,styleTags:['casual','minimal'],fitTags:['relaxed'],palette:0,neutral:0},
 {key:'layer',name:'轻开衫层次叠穿',top:'cardigan',bottom:'wide',neck:'v',line:.5,waist:.55,styleTags:['casual','romantic'],fitTags:['relaxed','vertical'],palette:2,neutral:2},
 {key:'jacket',name:'短外套利落搭配',top:'jacket',bottom:'trousers',neck:'collar',line:.8,waist:.4,styleTags:['casual','work'],fitTags:['vertical','relaxed'],palette:3,neutral:1},
];
const seasons=['warm-spring','cool-summer','warm-autumn','cool-winter'].map(id=>SEASONS.find(s=>s.id===id));
export const AUDIENCE_LOOKS=AUDIENCE_GROUPS.flatMap(group=>{
 const audience={gender:group.gender,ageBands:[group.ageBand]};
 const hair=hairRows.map(([key,name,length,texture,fringe,part,sideVolume,topVolume,jawVolume,edge,maintenance,mode='loose'])=>({id:`audience-${group.id}-hair-${key}`,category:'hair',audience,name,group:group.id,length,texture,fringe,part,sideVolume,topVolume,jawVolume,edge,maintenance,mode,layers:.4,family:mode==='loose'?length+'-'+texture:mode,styleTags:['minimal','casual',...(texture==='straight'?['work']:['romantic'])],visibleDetails:`${group.label}参考；${{short:'耳颈附近的短发',medium:'肩部附近的中长发',long:'完整过肩的长发'}[length]}，${{straight:'顺直纹理',wavy:'柔和波浪',curly:'自然卷曲'}[texture]}，${part==='side'?'侧分':'中分'}，${{side:'侧扫碎发',curtain:'八字刘海',none:'露额头'}[fringe]}${mode==='pony'?'，后颈低位扎起':''}。`}));
 const makeup=makeupRows.map((row,i)=>({...row,id:`audience-${group.id}-makeup-${row.id}`,category:'makeup',audience,group:group.id,family:row.id,intensity:i===3?'defined':'natural',technique:i===3?'outer':'soft',liner:i===3?'fine':'soft',shadowArea:.15,lipOpacity:.25,eyeFocus:.2,lipFocus:i===3?.4:.15,styleTags:['minimal','casual','work'],visibleDetails:group.gender==='male'?`${row.name}；均匀肤色、整理眉形，低光泽自然唇色，保留真实皮肤纹理。`:`${row.name}；轻薄底妆、柔和眉眼与适量唇颊气色，不用厚重遮盖掩去自然纹理。`}));
 const outfit=seasons.flatMap(season=>outfitRows.map(row=>{
  const top=season.palette[row.palette],bottom=season.neutrals[row.neutral];
  return {...row,id:`audience-${group.id}-outfit-${row.key}-${season.family}`,category:'outfit',audience,group:group.id,family:row.key,seasonId:season.id,seasonFamily:season.family,...season.target,topColor:top.hex,topColorName:top.name,bottomColor:bottom.hex,bottomColorName:bottom.name,inner:season.neutrals[0].hex,innerName:season.neutrals[0].name,name:`${season.name}配色 · ${row.name}`,visibleDetails:`${group.label}参考；${row.name}，上装${top.name}，${group.gender==='female'&&row.key==='knit'?'A字中长裙':'下装'}${bottom.name}${row.key==='layer'?'，内搭'+season.neutrals[0].name:''}。`};
 }));
 return [...hair,...makeup,...outfit];
});
