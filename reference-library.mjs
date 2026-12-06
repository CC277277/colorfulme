import {SEASONS} from './season-data.mjs';
import {AUDIENCE_LOOKS} from './audience-library.mjs';
export {AUDIENCE_LOOKS};
const lengthNames={short:'短发',medium:'肩部至锁骨长度',long:'过肩长发'};
const textureNames={straight:'顺直线条',wavy:'松弛波浪',curly:'明显卷曲纹理'};
const fringeNames={none:'露额头',side:'侧扫刘海',airy:'轻薄刘海',full:'齐刘海',curtain:'八字刘海'};
// Each row describes geometry used by both matching and the drawing, not a photo with a changeable caption.
const hairRows=[
  ['pixie-side','侧扫精灵短发','short','straight','side','side',.15,.8,.1,.35,'medium',.7],
  ['pixie-airy','轻盈微卷精灵短发','short','wavy','airy','side',.3,.65,.15,.2,'medium',.8],
  ['pixie-curly','卷曲纹理短发','short','curly','none','side',.45,.7,.1,.15,'low',.7],
  ['ear-bob','齐刘海耳下波波头','short','straight','full','center',.5,.1,.65,.95,'medium',.1],
  ['jaw-bob','中分下颌直线波波头','short','straight','none','center',.3,.1,.8,1,'medium',0],
  ['bob-curtain','八字刘海微卷波波头','short','wavy','curtain','center',.65,.2,.75,.2,'medium',.5],
  ['bob-curls','侧分蓬松卷波波头','short','curly','side','side',.9,.25,.8,.1,'medium',.5],
  ['bob-asymmetric','侧分不对称短波波头','short','straight','side','side',.2,.35,.45,.6,'medium',.4],
  ['bixie','侧分层次 Bixie 短发','short','wavy','airy','side',.45,.65,.25,.25,'medium',.9],
  ['french-curls','齐刘海法式卷波波头','short','curly','full','center',.8,.15,.85,.2,'medium',.4],
  ['short-tucked','露额侧分短直发','short','straight','none','side',.1,.25,.4,.65,'low',.2],
  ['short-shag','八字刘海短 Shag','short','wavy','curtain','center',.6,.55,.5,.15,'medium',1],
  ['short-side-curls','露耳侧扫短卷发','short','curly','side','side',.3,.65,.2,.1,'low',.65],
  ['lob-side','侧分低层次锁骨发','medium','straight','none','side',.2,.25,.45,.6,'low',.3],
  ['lob-curtain','八字刘海锁骨直发','medium','straight','curtain','center',.3,.2,.6,.55,'medium',.35],
  ['lob-swave','侧分 S 卷锁骨发','medium','wavy','none','side',.6,.3,.75,.2,'medium',.5],
  ['lob-full','齐刘海厚发尾中长发','medium','straight','full','center',.35,.1,.65,.9,'medium',.1],
  ['lob-curly','中分卷曲锁骨发','medium','curly','none','center',.85,.3,.85,.1,'low',.6],
  ['medium-shag','薄刘海中长 Shag','medium','wavy','airy','center',.55,.7,.5,.15,'medium',1],
  ['lob-swept','长侧刘海柔顺锁骨发','medium','straight','side','side',.25,.25,.55,.45,'medium',.45],
  ['medium-curtain-curls','八字刘海丰盈中卷','medium','curly','curtain','center',.95,.2,.9,.1,'medium',.65],
  ['medium-wolf','八字刘海高层次中长发','medium','wavy','curtain','center',.45,.75,.35,.2,'medium',1],
  ['medium-side-curls','侧扫刘海中长卷发','medium','curly','side','side',.65,.35,.8,.1,'medium',.55],
  ['medium-halfup','中长微卷半扎发','medium','wavy','none','center',.35,.6,.65,.25,'medium',.4,'halfup'],
  ['medium-pony','侧刘海中长低马尾','medium','straight','side','side',.2,.3,.2,.35,'low',.2,'pony'],
  ['medium-airy-curls','轻薄卷刘海中长卷发','medium','curly','airy','center',.75,.35,.75,.1,'medium',.55],
  ['long-center','中分顺直长发','long','straight','none','center',.1,.15,.25,.8,'low',.1],
  ['long-curtain','八字刘海低层次长发','long','straight','curtain','center',.3,.2,.45,.5,'medium',.4],
  ['long-side-wave','长侧刘海柔和大波浪','long','wavy','side','side',.55,.35,.7,.15,'high',.6],
  ['long-center-wave','中分松弛长波浪','long','wavy','none','center',.6,.25,.8,.15,'medium',.5],
  ['long-curly','侧分自然长卷发','long','curly','none','side',.8,.4,.85,.1,'low',.6],
  ['long-full-curls','齐刘海长卷发','long','curly','full','center',.85,.15,.9,.1,'medium',.6],
  ['long-layered','八字刘海层次长卷','long','wavy','curtain','center',.6,.45,.7,.15,'high',.95],
  ['long-airy','轻薄刘海长直发','long','straight','airy','center',.2,.15,.4,.65,'medium',.2],
  ['long-low-pony','露额低马尾','long','straight','none','center',.15,.15,.1,.55,'low',.1,'pony'],
  ['long-high-pony','侧刘海高马尾','long','wavy','side','side',.2,.95,.15,.25,'medium',.4,'highpony'],
  ['long-low-bun','八字碎发低盘发','long','straight','curtain','center',.25,.2,.2,.35,'medium',.2,'bun'],
  ['long-braid','侧分纹理长编发','long','curly','none','side',.3,.25,.6,.2,'medium',.4,'braid'],
  ['long-halfup-curls','轻薄卷刘海半扎长卷发','long','curly','airy','center',.45,.65,.8,.1,'medium',.5,'halfup'],
  ['long-curtain-curls','八字刘海蓬松长卷发','long','curly','curtain','center',.75,.25,.8,.1,'medium',.55],
  ['micro-bob','轻法式耳垂波波头','short','straight','full','center',.4,.15,.35,.7,'medium',.15],
  ['outward-bob','侧分轻外翻短波波','short','wavy','side','side',.6,.25,.6,.3,'medium',.35],
  ['curtain-bixie','八字刘海柔顺 Bixie','short','straight','curtain','center',.3,.45,.2,.3,'medium',.6],
  ['collar-curl','轻盈 C 弯锁骨发','medium','wavy','curtain','center',.45,.2,.6,.2,'medium',.25],
  ['glossy-wave','侧分柔亮水波纹中发','medium','wavy','none','side',.55,.15,.7,.1,'high',.35],
  ['butterfly','八字刘海蝴蝶层次长发','long','wavy','curtain','center',.65,.45,.65,.15,'high',.85],
  ['hime','脸周阶梯直线长发','long','straight','none','center',.35,.1,.55,.9,'medium',.2],
  ['wave-pony','侧碎发松弛低卷马尾','long','wavy','side','side',.25,.3,.25,.15,'medium',.35,'pony'],
];
const cutNotes={
  'pixie-side':'耳周与后颈收短，顶部保留侧扫长度。',
  'pixie-airy':'耳颈收短，顶部做碎层次，刘海保留轻薄纹理。',
  'pixie-curly':'收短耳颈与侧边，顶部保留自然卷纹。',
  'bixie':'后颈收短，前侧保留较长的脸周层次。',
  'short-shag':'脸周碎层次较明显，发尾边界较轻。',
  'medium-shag':'顶部短层次与下层长度形成差别，保留微卷纹理。',
  'medium-wolf':'顶部和脸周层次较高，发尾需要保留可用厚度。',
  'short-side-curls':'耳周收短，顶部与侧扫刘海保留卷度。',
  'long-layered':'脸周与发尾分层，卷度落点要结合真实发流确认。',
};
export const HAIR=hairRows.map(([id,name,length,texture,fringe,part,sideVolume,topVolume,jawVolume,edge,maintenance,layers,mode='loose'])=>({
  audience:{gender:'female',ageBands:['young']},
  id:'hair-'+id,category:'hair',name,length,texture,fringe,part,sideVolume,topVolume,jawVolume,edge,maintenance,layers,mode,
  family:mode==='loose'?length+'-'+texture:mode,asymmetric:id==='bob-asymmetric',diagram:mode==='loose'&&!cutNotes[id],
  styleTags:texture==='curly'||texture==='wavy'?['romantic','casual',...(length==='short'?['edgy']:[])]:['minimal','work',...(fringe==='airy'||fringe==='full'?['sweet']:['edgy'])],
  visibleDetails:`${lengthNames[length]}，${textureNames[texture]}，${part==='side'?'侧分':'中分'}，${fringeNames[fringe]}${mode!=='loose'?'；'+({halfup:'半扎',pony:'低马尾',highpony:'高马尾',bun:'低盘发',braid:'侧编发'}[mode]):''}。${cutNotes[id]||''}`,
}));

const makeupPalettes=[
  {id:'peach',name:'暖桃杏',lip:'#c9826f',cheek:'#d59b86',shadow:'#a88a72',warmth:.8,depth:-.45,clarity:-.6},
  {id:'rose',name:'冷玫瑰',lip:'#ad6c88',cheek:'#cc98ad',shadow:'#99878f',warmth:-.8,depth:-.3,clarity:-.65},
  {id:'coral',name:'清亮珊瑚',lip:'#e46b52',cheek:'#de9982',shadow:'#b68b69',warmth:.9,depth:-.15,clarity:.9},
  {id:'berry',name:'冷莓红',lip:'#a6385d',cheek:'#bf819a',shadow:'#8e7483',warmth:-.8,depth:.4,clarity:.8},
  {id:'cinnamon',name:'肉桂棕',lip:'#a26448',cheek:'#bd9275',shadow:'#896b51',warmth:.85,depth:.65,clarity:-.3},
  {id:'taupe',name:'灰棕豆沙',lip:'#9e798b',cheek:'#bc9da8',shadow:'#877d85',warmth:-.6,depth:.25,clarity:-.8},
  {id:'rosewood',name:'玫瑰奶茶',lip:'#b27d73',cheek:'#cd9c91',shadow:'#a38b7f',warmth:.25,depth:-.1,clarity:-.5},
  {id:'mauve',name:'柔雾梅子',lip:'#a8728c',cheek:'#c79eaf',shadow:'#998694',warmth:-.65,depth:.15,clarity:-.45},
];
const techniques=[
  {id:'soft',name:'低浓度同色妆',intensity:'natural',liner:'soft',shadowArea:.35,lipOpacity:.58,eyeFocus:.15,lipFocus:.25},
  {id:'lip',name:'唇色重点妆',intensity:'defined',liner:'fine',shadowArea:.22,lipOpacity:1,eyeFocus:.25,lipFocus:1},
  {id:'outer',name:'细眼尾重点妆',intensity:'natural',liner:'outer',shadowArea:.25,lipOpacity:.68,eyeFocus:.55,lipFocus:.35},
  {id:'diffused',name:'眼周柔雾妆',intensity:'defined',liner:'soft',shadowArea:.72,lipOpacity:.72,eyeFocus:.9,lipFocus:.45},
];
export const MAKEUP=makeupPalettes.flatMap(palette=>techniques.map(technique=>({
  ...palette,...technique,id:`makeup-${palette.id}-${technique.id}`,category:'makeup',family:technique.id,technique:technique.id,name:palette.name+' · '+technique.name,
  audience:{gender:'female',ageBands:['young']},
  clarity:Math.max(-1,Math.min(1,palette.clarity+(technique.id==='lip'?.15:technique.id==='diffused'?-.15:0))),
  styleTags:technique.id==='soft'?['sweet','casual','minimal']:technique.id==='lip'?['edgy','work']:technique.id==='outer'?['minimal','work']:['romantic','edgy'],
  visibleDetails:`${palette.name}唇颊；${technique.name}，${technique.liner==='outer'?'仅强调外眼尾':technique.liner==='fine'?'细眼线':'弱化硬眼线'}。比较唇色浓度、眼线走向与柔雾范围。`,
})));

const outfitStructures=[
  {id:'suit',name:'西装外套直筒裤',top:'blazer',bottom:'trousers',neck:'v',line:.85,waist:.3,styleTags:['work','minimal'],fitTags:['vertical'],topName:'西装外套',bottomName:'直筒长裤'},
  {id:'shirt',name:'衬衫直筒裤',top:'shirt',bottom:'trousers',neck:'collar',line:.7,waist:.9,styleTags:['work','minimal'],fitTags:['waist','vertical'],topName:'塞腰衬衫',bottomName:'直筒长裤'},
  {id:'cardigan',name:'开衫中长裙',top:'cardigan',bottom:'skirt',neck:'v',line:.35,waist:.6,styleTags:['romantic','casual'],fitTags:['relaxed','waist'],topName:'V 领开衫',bottomName:'中长裙'},
  {id:'crew',name:'圆领针织 A 字裙',top:'knit',bottom:'skirt',neck:'round',line:.2,waist:.8,styleTags:['sweet','romantic'],fitTags:['waist'],topName:'圆领针织',bottomName:'A 字裙'},
  {id:'scoop',name:'弧领上衣阔腿裤',top:'tee',bottom:'wide',neck:'scoop',line:.3,waist:.6,styleTags:['minimal','casual'],fitTags:['relaxed','waist'],topName:'弧领上衣',bottomName:'阔腿裤'},
  {id:'vest',name:'衬衫马甲叠穿',top:'vest',bottom:'trousers',neck:'collar',line:.8,waist:.3,styleTags:['work','edgy'],fitTags:['vertical'],topName:'衬衫与马甲',bottomName:'直筒长裤'},
  {id:'wrap',name:'拼色斜襟收腰连衣裙',top:'wrap',bottom:'dress',neck:'v',line:.3,waist:1,styleTags:['romantic','work'],fitTags:['waist'],topName:'拼色斜襟连衣裙',bottomName:''},
  {id:'jacket',name:'短外套直筒裤',top:'jacket',bottom:'jeans',neck:'round',line:.75,waist:.25,styleTags:['casual','edgy'],fitTags:['relaxed','vertical'],topName:'短外套',bottomName:'直筒裤'},
  {id:'cotton',name:'棉衬衫休闲直筒裤',top:'casual-shirt',bottom:'cotton-trousers',neck:'collar',line:.55,waist:.55,styleTags:['casual','minimal'],fitTags:['relaxed','vertical'],topName:'微宽松棉衬衫',bottomName:'休闲直筒裤',paletteIndex:1,neutralIndex:2},
  {id:'stripe',name:'细条纹针织阔腿裤',top:'stripe-knit',bottom:'wide',neck:'round',line:.4,waist:.65,styleTags:['casual','minimal'],fitTags:['relaxed','waist'],topName:'细条纹针织衫',bottomName:'高腰阔腿裤',paletteIndex:2,neutralIndex:0},
  {id:'dress',name:'方领收腰中长连衣裙',top:'dress',bottom:'dress',neck:'square',line:.35,waist:.9,styleTags:['romantic','sweet'],fitTags:['waist'],topName:'方领收腰中长连衣裙',bottomName:'',paletteIndex:3,neutralIndex:0},
  {id:'trench',name:'轻风衣百褶裙叠穿',top:'trench',bottom:'pleated-skirt',neck:'collar',line:.7,waist:.5,styleTags:['casual','work'],fitTags:['relaxed','vertical'],topName:'敞穿轻风衣',bottomName:'百褶中长裙',paletteIndex:1,neutralIndex:0},
];
const outfitPalettes=SEASONS.map(season=>({id:season.id,seasonId:season.id,seasonFamily:season.family,name:season.name,topColor:season.palette[0].hex,topColorName:season.palette[0].name,bottomColor:season.neutrals[1].hex,bottomColorName:season.neutrals[1].name,inner:season.neutrals[0].hex,innerName:season.neutrals[0].name,...season.target}));
const brightWinterNeutrals=SEASONS.find(season=>season.id==='bright-winter').neutrals;
const lightSpringJacketSkirt={
  name:'浅春配色 · 短外套牛仔半裙',family:'cropped-jacket-skirt',top:'jacket',bottom:'skirt',neck:'round',line:.42,styleTags:['minimal','romantic','work'],
  topName:'无领短外套',topColor:'#fff2d9',topColorName:'奶油白',
  bottomName:'高腰牛仔 A 字半裙',bottomColor:'#77a9c2',bottomColorName:'浅牛仔蓝',inner:'#ffdab9',innerName:'浅桃色',
  visibleDetails:'奶油白无领短外套搭浅桃色圆领针织，配浅牛仔蓝高腰 A 字半裙、奶油白平底鞋和暖棕小包。',
};
const deepAutumnOutfits={
  cotton:{name:'深秋配色 · 针织领衫高腰直筒裤',top:'knit-polo',bottom:'trousers',topName:'短袖针织翻领衫',bottomName:'高腰直筒裤',waist:.75,fitTags:['waist','vertical'],visibleDetails:'酒红细针织翻领衫搭配橄榄绿高腰直筒裤，配咖棕细腰带和乐福鞋。'},
  dress:{name:'深秋配色 · 船领侧褶连衣裙',neck:'boat',topName:'船领侧褶连衣裙',visibleDetails:'赤陶色长袖中长裙，浅船领，腰侧斜褶收出腰线，搭配深棕低跟鞋。'},
};
export const OUTFITS=outfitStructures.flatMap(structure=>outfitPalettes.map(base=>{
  const bottom=base.id==='bright-winter'?brightWinterNeutrals[{shirt:3,cardigan:0,vest:0,wrap:2}[structure.id]??1]:null;
  let palette=bottom?{...base,bottomColor:bottom.hex,bottomColorName:bottom.name}:base;
  if(structure.paletteIndex!==undefined){
    const season=SEASONS.find(season=>season.id===base.seasonId),accent=season.palette[structure.paletteIndex],top=structure.id==='trench'?season.neutrals[1]:accent,bottom=season.neutrals[structure.neutralIndex];
    palette={...base,topColor:top.hex,topColorName:top.name,bottomColor:bottom.hex,bottomColorName:bottom.name,inner:accent.hex,innerName:accent.name};
  }
  return {
  ...structure,...palette,id:`outfit-${structure.id}-${palette.id}`,category:'outfit',family:structure.id,name:`${palette.name}配色 · ${structure.name}`,
  audience:{gender:'female',ageBands:['young']},
  visibleDetails:`${structure.topName}（${structure.id==='stripe'?palette.innerName+'与'+SEASONS.find(season=>season.id===base.seasonId).neutrals[0].name+'细条纹':palette.topColorName}）${structure.bottomName?'＋'+structure.bottomName+'（'+palette.bottomColorName+'）':structure.id==='dress'?'，上下同色':'，裙身'+palette.bottomColorName}；${{v:'V 领',collar:'翻领',round:'圆领',scoop:'弧形领口',square:'方领'}[structure.neck]}${['blazer','vest','jacket','trench'].includes(structure.top)?'，内搭'+palette.innerName:''}。`,
  ...(base.id==='deep-autumn'?deepAutumnOutfits[structure.id]:undefined),
  ...(base.id==='light-spring'&&structure.id==='wrap'?lightSpringJacketSkirt:undefined),
};}));

export const FRAMES=['rectangle','panto','oval','cat-eye','geometric','round','aviator','browline'].flatMap(shape=>['fine','bold'].map(weight=>({
  id:`frame-${shape}-${weight}`,category:'glasses',family:shape,shape,weight,
  name:({rectangle:'柔角细长方框',panto:'小巧波士顿框',oval:'复古窄椭圆框','cat-eye':'微挑猫眼框',geometric:'柔角六边形框',round:'轻盈小圆框',aviator:'纤细飞行员框',browline:'极简眉线框'}[shape])+' · '+(weight==='fine'?'纤细金属':'轻盈板材'),
  angularity:['rectangle','geometric','browline'].includes(shape)?.7:shape==='cat-eye'?.5:.2,
  height:['round','aviator','panto'].includes(shape)?.8:shape==='oval'?.35:.55,
  visibleDetails:'',
})));
export const LOOKS=[...HAIR,...MAKEUP,...OUTFITS,...AUDIENCE_LOOKS];

export const STARS=[
  {
    "id": "star-iu",
    "name": "IU 李知恩 · 花环与浅色肌理",
    "source": "https://commons.wikimedia.org/wiki/File:240315_%EC%95%84%EC%9D%B4%EC%9C%A0_%ED%8C%AC%EC%8B%B8%EC%9D%B8%ED%9A%8C_02.jpg",
    "styleTags": [
      "sweet",
      "romantic"
    ],
    "visibleDetails": "白色肌理上衣、粉白花环、轻薄刘海与红棕长发，唇面带光泽。",
    "referenceUse": "参考轻盈刘海、浅色肌理与柔和装饰；花环属于活动造型，不作为日常穿搭要求。",
    "paletteAxes": {
      "warmth": 0.1,
      "depth": -0.8,
      "clarity": -0.5
    },
    "category": "style",
    "family": "star-iu"
  },
  {
    "id": "star-jennie",
    "name": "Jennie 金珍妮 · 黑白双辫与长链",
    "source": "https://commons.wikimedia.org/wiki/File:Blackpink%27s_Jennie_in_Chanel_Coco_Crush,_July_3,_2024_(2).png",
    "styleTags": [
      "edgy",
      "casual"
    ],
    "visibleDetails": "中分双辫、脸侧碎发、黑色白边背心与金色长链。",
    "referenceUse": "参考黑白配色、编发与一件长配饰的组合；不把品牌首饰作为必要购买项。",
    "paletteAxes": {
      "warmth": 0,
      "depth": 0.6,
      "clarity": 1
    },
    "category": "style",
    "family": "star-jennie"
  },
  {
    "id": "star-kim-taeri",
    "name": "金泰梨 Kim Tae-ri · 单色高领与泡袖",
    "source": "https://commons.wikimedia.org/wiki/File:Kim_Tae-ri_PRADA_BEAUTY_Photo_call_August_2024.png",
    "styleTags": [
      "minimal",
      "romantic"
    ],
    "visibleDetails": "黑色高领上衣或连衣裙上半身，泡袖和袖侧纽扣，顺直披发。",
    "referenceUse": "参考单色整体和袖型细节，照片只展示上半身，不能据此推断裙长或下装。",
    "paletteAxes": {
      "warmth": 0,
      "depth": 0.9,
      "clarity": 0.6
    },
    "category": "style",
    "family": "star-kim-taeri"
  },
  {
    "id": "star-han-sohee",
    "name": "韩韶禧 Han So-hee · 蕾丝礼服与侧分波浪",
    "source": "https://commons.wikimedia.org/wiki/File:20241108_Han_Sohee_for_BOUCHERON_01.jpg",
    "styleTags": [
      "romantic"
    ],
    "visibleDetails": "白色蕾丝无肩带礼服、侧分波浪长发与蓝色宝石项链。",
    "referenceUse": "参考蕾丝肌理、侧分卷度和领口留白；这是正式活动造型，日常可简化装饰。",
    "paletteAxes": {
      "warmth": -0.3,
      "depth": -0.5,
      "clarity": 0.4
    },
    "category": "style",
    "family": "star-han-sohee"
  },
  {
    "id": "star-suzy",
    "name": "秀智 Bae Suzy · 齐刘海与珠饰外套",
    "source": "https://commons.wikimedia.org/wiki/File:20241128_Bae_Suzy_CELINE_photocall.jpg",
    "styleTags": [
      "edgy",
      "romantic"
    ],
    "visibleDetails": "厚齐刘海、盘发和两侧长发丝，黑色高领内搭，外套边缘有大颗花形珠饰。",
    "referenceUse": "参考干净发髻与装饰外套的主次关系；不是普通素面通勤西装的示例。",
    "paletteAxes": {
      "warmth": -0.1,
      "depth": 0.8,
      "clarity": 0.7
    },
    "category": "style",
    "family": "star-suzy"
  },
  {
    "id": "star-yoona",
    "name": "允儿 YoonA · 米色风衣与白色内搭",
    "source": "https://commons.wikimedia.org/wiki/File:Yoona_at_Incheon_Airport_on_25032025_(1).jpg",
    "styleTags": [
      "work",
      "minimal",
      "casual"
    ],
    "visibleDetails": "米色风衣、白色短上衣、米白高腰阔腿裤与黑色腰带，侧分长发。",
    "referenceUse": "参考基础色层次、风衣和阔腿裤轮廓；通勤时可按需要换成长款内搭。",
    "paletteAxes": {
      "warmth": 0.5,
      "depth": -0.7,
      "clarity": -0.6
    },
    "category": "style",
    "family": "star-yoona"
  },
  {
    "id": "star-kim-goeun",
    "name": "金高银 Kim Go-eun · 短发与白色简洁礼服",
    "source": "https://commons.wikimedia.org/wiki/File:Kim_Go-eun_at_the_2024_Toronto_International_Film_Festival.jpg",
    "styleTags": [
      "minimal",
      "edgy"
    ],
    "visibleDetails": "贴头短发、白色无肩带修身礼服，搭配细项链与垂坠耳饰。",
    "referenceUse": "参考短发露出五官与简洁礼服线条；这是红毯造型，不是日常通勤示例。",
    "paletteAxes": {
      "warmth": -0.1,
      "depth": -0.5,
      "clarity": 0.4
    },
    "category": "style",
    "family": "star-kim-goeun"
  },
  {
    "id": "star-shin-mina",
    "name": "申敏儿 Shin Min-a · 浅粉衬衫与自然披发",
    "source": "https://commons.wikimedia.org/wiki/File:Shin_Min-a_in_September_2024.png",
    "styleTags": [
      "casual",
      "minimal",
      "sweet"
    ],
    "visibleDetails": "浅粉色翻领衬衫、自然披发与轻薄脸侧发丝，妆容浓度较低。",
    "referenceUse": "参考浅色衬衫、自然发丝与克制妆面的组合；不把照片光线当作真实肤色依据。",
    "paletteAxes": {
      "warmth": -0.4,
      "depth": -0.6,
      "clarity": -0.6
    },
    "category": "style",
    "family": "star-shin-mina"
  }
];
