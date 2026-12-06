import {SEASONS} from './season-data.mjs';

export const clamp=(value,min=-1,max=1)=>Math.max(min,Math.min(max,value));
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
const rgbMean=values=>[0,1,2].map(channel=>mean(values.map(rgb=>rgb[channel])));
export const hex=rgb=>'#'+rgb.map(value=>Math.round(clamp(value,0,255)).toString(16).padStart(2,'0')).join('');

export function lab(rgb){
  const [r,g,b]=rgb.map(value=>{const c=value/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});
  const f=value=>value>216/24389?Math.cbrt(value):(24389/27*value+16)/116;
  const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047);
  const y=f(.2126729*r+.7151522*g+.072175*b);
  const z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);
  return {l:116*y-16,a:500*(x-y),b:200*(y-z)};
}

function pixels(image,point,radius){
  const output=[],x=Math.round(point.x*image.width),y=Math.round(point.y*image.height);
  for(let row=Math.max(0,y-radius);row<=Math.min(image.height-1,y+radius);row++){
    for(let col=Math.max(0,x-radius);col<=Math.min(image.width-1,x+radius);col++){
      const offset=(row*image.width+col)*4;
      if(image.data[offset+3]>240)output.push(Array.from(image.data.slice(offset,offset+3)));
    }
  }
  return output;
}

function trimmed(values){
  if(values.length<12)throw Error('脸部可用像素不足，请使用更清晰的正面照片。');
  const sorted=values.map(rgb=>({rgb,l:lab(rgb).l})).sort((a,b)=>a.l-b.l);
  const cut=Math.floor(sorted.length*.2);
  return sorted.slice(cut,sorted.length-cut).map(value=>value.rgb);
}

export function extractFeatures(image,faces){
  if(faces.length!==1)throw Error(faces.length?'照片中有多个人，请只保留一张正脸。':'没有检测到人脸，请换一张清晰的正脸照片。');
  const p=faces[0],w=image.width,h=image.height;
  const distance=(a,b)=>Math.hypot((p[a].x-p[b].x)*w,(p[a].y-p[b].y)*h);
  const faceWidth=distance(234,454),faceHeight=distance(10,152);
  const faceFraction=faceWidth/w;
  if(w<280||h<280||faceFraction<.16||faceWidth<110)throw Error('脸部太小，请裁掉多余背景，上传清晰的正脸近照。');
  if(Math.abs(p[33].y-p[263].y)*h>faceWidth*.12||Math.abs(p[1].x-(p[234].x+p[454].x)/2)*w>faceWidth*.19)throw Error('面部倾斜或侧转较多，请正对镜头重新拍摄。');
  if([10,152,234,454].some(i=>p[i].x<.01||p[i].x>.99||p[i].y<.01||p[i].y>.99))throw Error('面部轮廓被裁切，请让额头、下巴和两侧脸颊完整入镜。');

  const radius=Math.max(3,Math.round(faceWidth*.025));
  const regions=[[50,205,116,118],[280,425,345,347]].map(indexes=>trimmed(indexes.flatMap(i=>pixels(image,p[i],radius))));
  const rawSides=regions.map(rgbMean),rawSkin=rgbMean(rawSides);
  const rawLight=rawSides.map(rgb=>lab(rgb).l);
  if(Math.abs(rawLight[0]-rawLight[1])>17)throw Error('左右脸亮度差异过大，请避开侧光，在均匀自然光下重拍。');
  const rawClipped=regions.flat().filter(rgb=>Math.max(...rgb)>250||Math.max(...rgb)<18).length/regions.flat().length;
  if(rawClipped>.28||lab(rawSkin).l<18||lab(rawSkin).l>94)throw Error('面部过暗或高光丢失较多，无法稳定取色，请调整光线后重拍。');

  const eyeRegions=[[33,133,159,145],[263,362,386,374]].flatMap(indexes=>{
    const xs=indexes.map(i=>p[i].x),ys=indexes.map(i=>p[i].y),values=[];
    for(let y=Math.round(Math.min(...ys)*h);y<=Math.round(Math.max(...ys)*h);y++){
      for(let x=Math.round(Math.min(...xs)*w);x<=Math.round(Math.max(...xs)*w);x++){
        const offset=(y*w+x)*4,rgb=Array.from(image.data.slice(offset,offset+3));
        const avg=mean(rgb);
        if(rgb.length===3&&avg>90&&avg<248&&(Math.max(...rgb)-Math.min(...rgb))/avg<.3)values.push(rgb);
      }
    }
    return values.sort((a,b)=>mean(b)-mean(a)).slice(0,Math.max(0,Math.floor(values.length*.4)));
  });
  const reference=eyeRegions.length>=12?rgbMean(eyeRegions):null;
  // shortcut: sclera normalization is approximate; validate on calibrated, consented portraits before claiming diagnostic accuracy.
  const gains=reference?reference.map(value=>clamp(mean(reference)/value*.95,.7,1.4)):[1,1,1];
  const correct=rgb=>rgb.map((value,i)=>clamp(value*gains[i],0,255));
  const skin=correct(rawSkin),skinLab=lab(skin);
  const hue=(Math.atan2(skinLab.b,skinLab.a)*180/Math.PI+360)%360;
  const chroma=Math.hypot(skinLab.a,skinLab.b);
  if(chroma<1)throw Error('照片接近黑白或肤色色度过低，请换未经去色或滤镜处理的彩色照片。');

  const hairPoints=[{x:p[234].x-faceFraction*.06,y:p[10].y+(p[152].y-p[10].y)*.18},{x:p[454].x+faceFraction*.06,y:p[10].y+(p[152].y-p[10].y)*.18},{x:p[10].x,y:p[10].y-(p[152].y-p[10].y)*.12}];
  const hairSamples=hairPoints.filter(point=>point.x>.02&&point.x<.98&&point.y>.02&&point.y<.98).map(point=>pixels(image,point,radius)).filter(values=>values.length>=12).map(values=>correct(rgbMean(trimmed(values)))).filter(rgb=>lab(rgb).l<skinLab.l-10);
  const hair=hairSamples.length>=2?rgbMean(hairSamples):null;
  const eyeSamples=[468,473].filter(i=>p[i]).flatMap(i=>pixels(image,p[i],Math.max(1,Math.round(faceWidth*.007))));
  const iris=eyeSamples.length?correct(rgbMean(eyeSamples)):null;
  const hairL=hair?lab(hair).l:skinLab.l-20,irisL=iris?lab(iris).l:hairL;
  const contrast=clamp((skinLab.l-Math.min(hairL,irisL))/65,0,1);
  const overall=skinLab.l*.55+hairL*.3+irisL*.15;
  const faceRatio=faceHeight/faceWidth,jawRatio=distance(172,397)/distance(21,251);
  const shape=faceRatio>1.5?'긴형':jawRatio<.72?'역삼각형':faceRatio<1.35?(distance(172,397)/faceWidth>.9?'각진형':'둥근형'):'계란형';
  const warnings=[];
  if(!reference)warnings.push('眼白参考不足，照片色偏尚未校正，冷暖建议优先复核。');
  if(!hair)warnings.push('天然发色未能可靠取样，深浅与对比判断的依据较少。');
  if(chroma<8)warnings.push('本张照片的肤色色度很低，色相角不稳定，冷暖方向请以比色复核为主。');
  if(Math.max(...gains)-Math.min(...gains)>.35)warnings.push('照片存在较明显色偏，建议补拍自然光照片。');
  if(rawClipped>.05)warnings.push('部分面部像素接近过曝或暗部丢失，建议用另一张照片对照。');
  return {skin:hex(skin),rawSkin:hex(rawSkin),hair:hair?hex(hair):null,iris:iris?hex(iris):null,skinLab,hue,chroma,contrast,faceRatio,shape,corrected:Boolean(reference),warnings,
    axes:{warmth:clamp((hue-63)/18),depth:clamp((57-overall)/30),clarity:clamp((contrast-.5)*1.5+(chroma-(32-.2*skinLab.l))/18)},
    weights:{warmth:chroma<8?.1:reference?.55:.22,depth:hair?.5:.22,clarity:hair?.6:.3}};
}

export function rankSeasons(features,answers={}){
  const axes={...features.axes},weights={...features.weights};
  for(const axis of ['warmth','depth','clarity']){
    const votes=Object.values(answers).filter(answer=>answer.axis===axis&&Number.isFinite(answer.value));
    if(votes.length){axes[axis]=(axes[axis]*weights[axis]+votes.reduce((sum,vote)=>sum+vote.value,0)*1.2)/(weights[axis]+votes.length*1.2);weights[axis]=1;}
  }
  const candidates=SEASONS.map(season=>({season,distance:Math.sqrt(Object.keys(axes).reduce((sum,axis)=>sum+weights[axis]*(axes[axis]-season.target[axis])**2,0)/Object.values(weights).reduce((a,b)=>a+b,0))})).sort((a,b)=>a.distance-b.distance);
  const answered=Object.values(answers).filter(answer=>answer.value!==null).length;
  return {axes,candidates: candidates.slice(0,3),primary:candidates[0].season,ambiguous:candidates[1].distance-candidates[0].distance<.12,answered,stage:answered>=4?'照片＋比色复核':'照片初测'};
}

export const DRAPES=[
  {id:'temperature-pink',axis:'warmth',question:'哪侧让脸部肤色更均匀、阴影更轻？',left:{name:'冷玫瑰',color:'#c9688a',value:-1},right:{name:'暖珊瑚',color:'#d87963',value:1}},
  {id:'temperature-white',axis:'warmth',question:'再用白色复核冷暖：哪侧更协调？',left:{name:'奶油白',color:'#f3e4c8',value:1},right:{name:'冷柔白',color:'#eef0f3',value:-1}},
  {id:'value-blue',axis:'depth',question:'浅色与深色，哪侧更能衬出五官？',left:{name:'浅蓝',color:'#b9d0e0',value:-1},right:{name:'深蓝',color:'#2d415e',value:1}},
  {id:'value-rose',axis:'depth',question:'用另一组深浅色再比较一次。',left:{name:'深莓色',color:'#6e3048',value:1},right:{name:'浅玫瑰',color:'#d9bcc6',value:-1}},
  {id:'clarity-blue',axis:'clarity',question:'鲜艳色与灰雾色，哪侧让人先看到你的脸？',left:{name:'清亮蓝',color:'#3164ba',value:1},right:{name:'灰雾蓝',color:'#899caf',value:-1}},
  {id:'clarity-pink',axis:'clarity',question:'再比较清亮与柔和，观察颜色会不会抢过五官。',left:{name:'柔玫瑰',color:'#b98e9d',value:-1},right:{name:'鲜玫红',color:'#db4086',value:1}},
];
