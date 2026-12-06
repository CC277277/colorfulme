import {clamp,lab} from './color-engine.mjs';
import {FRAMES} from './reference-library.mjs';
import {audienceMatches} from './audience.mjs';
export const STYLE_NAMES={auto:'按照片线索',minimal:'干净极简',sweet:'清新甜美',romantic:'浪漫复古',edgy:'摩登个性',work:'利落通勤',casual:'日常休闲'};
export const SHAPE_NAMES={oval:'鹅蛋脸',round:'圆脸',square:'方脸',long:'长脸',heart:'倒三角脸'};
const shapes={'계란형':'oval','둥근형':'round','각진형':'square','긴형':'long','역삼각형':'heart'};
const prototypes={oval:{faceRatio:1.42,taper:.12,angularity:.25},round:{faceRatio:1.22,taper:.08,angularity:.1},square:{faceRatio:1.27,taper:.03,angularity:.9},long:{faceRatio:1.7,taper:.1,angularity:.3},heart:{faceRatio:1.4,taper:.32,angularity:.3}};
const rgb=color=>color.match(/\w\w/g).map(c=>parseInt(c,16));
const fringeCoverage={none:0,side:.3,airy:.4,full:1,curtain:.55};
export const faceShape=(features,preferences={})=>preferences.faceShape&&preferences.faceShape!=='auto'?preferences.faceShape:shapes[features.shape];

export function faceProfile(features,preferences={}){
  const measured=features.observations?.geometry;
  const shape=faceShape(features,preferences);
  return {...(measured||{eyeSpacing:.22,eyeOpenness:.28,mouthRatio:.38}),...(preferences.faceShape&&preferences.faceShape!=='auto'?prototypes[shape]:measured||prototypes[shape]),shape};
}

// shortcut: these are disclosed editorial trial rules, not a learned or clinically validated suitability model.
export function rankLooks(items,category,{features,axes,preferences={},season,body,audience}){
  const profile=faceProfile(features,preferences),longness=clamp((profile.faceRatio-1.4)/.25),angular=profile.angularity,taper=clamp((profile.taper-.08)/.25,0,1);
  const iris=features.observations?.iris;
  const contrast=iris?clamp((features.skinLab.l-iris.lab.l)/65,0,1):features.contrast;
  const weights=features.weights||{warmth:.5,depth:.5,clarity:.5};
  return items.filter(item=>item.category===category).filter(item=>{
    if(audience?!audienceMatches(item,audience):item.id.startsWith('audience-'))return false;
    if(category==='outfit'&&season&&item.seasonFamily!==season.family)return false;
    if(category==='makeup'&&Math.abs(axes.warmth)>.35&&item.warmth*axes.warmth<-.2)return false;
    if(category==='hair'){
      if(preferences.hairLength&&preferences.hairLength!=='auto'&&item.length!==preferences.hairLength)return false;
      if(preferences.stylingTime==='low'&&preferences.hairTexture&&preferences.hairTexture!=='auto'&&item.texture!==preferences.hairTexture)return false;
    }
    return category!=='makeup'||!preferences.makeupIntensity||preferences.makeupIntensity==='auto'||item.intensity===preferences.makeupIntensity;
  }).map(item=>{
    let score=0;const reasons=[],cautions=[];
    if(item.styleTags?.includes(preferences.style)){score+=1.4;reasons.push(`呼应你选择的${STYLE_NAMES[preferences.style]}`);}
    if(item.styleTags?.includes(preferences.occasion)){score+=1.6;reasons.push(`兼顾${STYLE_NAMES[preferences.occasion]}场景`);}
    if(category==='hair'){
      const softness=item.texture==='straight'?0:item.texture==='wavy'?.7:1;
      score+=longness*(item.sideVolume*3-item.topVolume*3+fringeCoverage[item.fringe]*2.6-(item.length==='long'&&item.texture==='straight'?1.8:0));
      score+=angular*(softness*2.2+(item.fringe==='side'||item.fringe==='curtain'?1.1:0)-item.edge*1.5);
      score+=taper*(item.jawVolume*2.6-item.topVolume*1.1);
      if(longness>.45){
        if(item.sideVolume>.45)reasons.push('侧面体积回应照片中偏长的纵向比例');
        if(fringeCoverage[item.fringe]>.3)reasons.push('刘海在视觉上分割纵向留白');
        if(item.length==='long'&&item.texture==='straight'&&item.fringe==='none'){score-=3;cautions.push('露额直线长发会进一步强调纵向比例，当前不是优先方向');}
      }else if(longness<-.4){
        if(item.topVolume>.5)reasons.push('较高的顶部轮廓增加纵向线条');
        if(item.sideVolume<.4)reasons.push('两侧体积较收，减少脸颊附近的横向扩张');
        if(item.edge>.8&&item.jawVolume>.6){score-=2.4;cautions.push('下颌齐切与厚发尾会强调横向宽度');}
      }
      if(angular>.5&&softness>.5)reasons.push('弧形纹理与下颌转折形成柔和对比');
      if(taper>.5&&item.jawVolume>.6)reasons.push('下半部发量回应额颌宽度差');
      if(item.texture===preferences.hairTexture){score+=2;reasons.push('贴近你填写的自然纹理');}
      if(preferences.hairDensity==='fine'){
        score+=(1-item.layers)*2-item.layers*1.4-(item.length==='long'?1:0);
        if(item.layers<.45)reasons.push('保留较完整的发尾边界，兼顾偏少发量');
        else cautions.push('偏少发量做较高层次前，需要检查发尾厚度');
      }else if(preferences.hairDensity==='thick'){
        score+=item.layers*1.7-item.sideVolume*.7;
        if(item.layers>.5)reasons.push('层次提供调整厚重感的空间');
      }
      if(preferences.stylingTime==='low'&&item.maintenance==='high'){score-=4;cautions.push('需要较细致的造型，超出你选择的少打理方向');}
      if(preferences.stylingTime==='medium'&&item.maintenance==='high')score-=1.5;
      if(preferences.hairTexture&&preferences.hairTexture!=='auto'&&item.texture!==preferences.hairTexture){score-=1.3;cautions.push('需要改变原生纹理，先确认吹整或烫发条件');}
      if(!preferences.hairTexture||preferences.hairTexture==='auto')cautions.push('自然卷度尚未提供，不能确认示意卷度是否容易维持');
      if(!preferences.hairDensity||preferences.hairDensity==='auto')cautions.push('发量尚未提供，剪层次前仍需检查真实厚度');
    }else{
      for(const [axis,weight] of [['warmth',3],['clarity',1.7],['depth',1.3]]){
        score+=weight*clamp(weights[axis],.1,1)*(1-Math.abs(item[axis]-axes[axis])/2);
      }
      reasons.push('结合本次肤色方向、肤发明暗与色彩对比筛选');
      if(category==='makeup'){
        score+=1.6*(1-Math.abs(item.lipFocus-contrast));
        if(iris)reasons.push('虹膜与肤色的明暗差用于控制唇眼重点强弱');
        if(iris?.hueReliable){const shadow=lab(rgb(item.shadow)),hue=(Math.atan2(shadow.b,shadow.a)*180/Math.PI+360)%360,d=Math.abs(hue-iris.hue);score+=.45*(1-Math.min(d,360-d)/180);reasons.push('虹膜色相仅作小权重的配色呼应');}
        if(profile.eyeOpenness<.22){score+=item.technique==='outer'?1.3:0;if(item.shadowArea>.5){score-=2.8;cautions.push('本张照片眼部开合较低，大面积眼影需要睁眼试妆确认');}}
        if(profile.eyeSpacing>.25&&item.liner==='outer'){score-=1.2;cautions.push('眼尾延长可能放大横向间距，长度需克制');}
        if(profile.eyeSpacing<.19&&item.liner==='outer')score+=1;
        score+=angular*(item.technique==='soft'?1:.2);
        if(features.skinLab.l<45&&item.depth<-.4){score-=.7;cautions.push('低明度肤色试浅唇时，需要避免过灰或遮盖过强');}
        if(preferences.makeupIntensity&&preferences.makeupIntensity!=='auto')reasons.push('符合你限定的妆容浓度');
      }else{
        if(season&&item.seasonId===season.id){score+=2;reasons.push('直接使用本次主要季型的推荐色与基础色');}
        else if(season)reasons.push('同季相邻配色，按本次冷暖、深浅和清柔比较后保留');
        score+=longness*(item.neck==='round'||item.neck==='scoop'?1.6:-.8)+angular*(1-Math.abs(item.line-.5));
        if(preferences.fitGoal&&preferences.fitGoal!=='auto'&&item.fitTags.includes(preferences.fitGoal)){score+=2.5;reasons.push('版型意向符合你填写的目标');}
        if(longness>.5&&(item.neck==='round'||item.neck==='scoop'))reasons.push('弧线领口与偏长的脸部比例形成横向呼应');
        if(body){
          const waistNeed=clamp((1.65-body.legTorso)/.6,0,1),shoulderBalance=clamp((body.shoulderHip-1.5)/.6);
          const verticalNeck=['v','collar'].includes(item.neck),structured=['blazer','jacket','trench'].includes(item.top);
          score+=waistNeed*item.waist*1.8+shoulderBalance*(verticalNeck?1:-.2)+Math.max(0,-shoulderBalance)*(structured?1:0);
          reasons.unshift(`全身照：${waistNeed>.15?'比较明确腰线与上下段视觉长度':'保留自然上下段比例'}；${shoulderBalance>.25?(verticalNeck?'纵向领口回应肩部跨度':'肩部细节宜简洁'):shoulderBalance<-.25?(structured?'外套结构增加上半部轮廓':'肩部可保留适度体积'):'肩线从自然平衡开始'}`);
          cautions.push('全身照仅提供二维关键点比例，不测量真实腰围、骨架或合身尺码');
        }else cautions.push('没有全身与尺寸资料，这里只比较配色、领口及版型意向');
      }
    }
    if(!reasons.length)reasons.push('综合照片比例和可执行性排列，不按单一脸型直接定论');
    return {item,score,reasons:[...new Set(reasons)],cautions:[...new Set(cautions)]};
  }).sort((a,b)=>b.score-a.score||a.item.id.localeCompare(b.item.id));
}

export function topFour(rows,limit=4){
  const selected=[],remaining=[...rows];
  while(selected.length<limit&&remaining.length){
    remaining.sort((a,b)=>adjusted(b)-adjusted(a)||a.item.id.localeCompare(b.item.id));
    const alreadyUpdo=selected.some(row=>row.item.category==='hair'&&row.item.mode!=='loose');
    const index=alreadyUpdo?remaining.findIndex(row=>row.item.category!=='hair'||row.item.mode==='loose'):0;
    if(index<0)break;
    selected.push(remaining.splice(index,1)[0]);
  }
  function adjusted(row){return row.score-selected.filter(other=>other.item.family===row.item.family).length*1.8-(row.item.category==='glasses'?selected.filter(other=>other.item.weight===row.item.weight).length*.9:0);}
  return selected;
}
export function selectLooks(items,category,context,limit=4){
  let rows=rankLooks(items,category,context);
  if(!rows.length&&category==='makeup'&&context.preferences?.makeupIntensity&&context.preferences.makeupIntensity!=='auto'){
    rows=rankLooks(items,category,{...context,preferences:{...context.preferences,makeupIntensity:'auto'}});
    for(const row of rows)row.reasons.unshift('所选妆感暂无合适配图，先展示同色调的妆容参考');
  }
  if(limit>4){const initial=new Set(selectLooks(items,category,context).map(row=>row.item.id));rows=rows.filter(row=>initial.has(row.item.id)||row.score>=rows[0].score-2.5);}
  if(category!=='outfit')return topFour(rows,limit);
  const selected=[];
  while(selected.length<limit&&rows.length){
    const adjusted=row=>row.score-selected.filter(other=>other.item.topColor===row.item.topColor).length*3;
    rows.sort((a,b)=>adjusted(b)-adjusted(a)||a.item.id.localeCompare(b.item.id));
    const next=rows.shift();selected.push(next);
    for(let i=rows.length-1;i>=0;i--)if(rows[i].item.family===next.item.family)rows.splice(i,1);
  }
  return selected;
}

export function selectStars(stars,preferences={},axes,features,limit=4){
  const profile=faceProfile(features,preferences),longness=clamp((profile.faceRatio-1.4)/.25);
  return topFour(stars.map(item=>({item,score:(item.styleTags.includes(preferences.style)?2:0)+(item.styleTags.includes(preferences.occasion)?2:0)+Object.keys(item.paletteAxes).reduce((sum,axis)=>sum+(1-Math.abs(item.paletteAxes[axis]-axes[axis])/2),0)+(item.styleTags.includes('romantic')?profile.angularity*.5:0)+(item.styleTags.includes('sweet')?longness*.3:0),
    reasons:['借鉴这套造型的配色与线条；不表示本人长相或明星季型相同',item.referenceUse],cautions:['明星造型只作文字参考，需换成自己的色卡和可执行版型']})),limit);
}

export function frameIdeas(features,axes,preferences={},limit=4){
  const p=faceProfile(features,preferences),longness=clamp((p.faceRatio-1.4)/.25),contrast=features.observations?.iris?clamp((features.skinLab.l-features.observations.iris.lab.l)/65,0,1):features.contrast;
  const warm=axes.warmth>.22,color=axes.depth>.4?'#383542':Math.abs(axes.warmth)<.22?'#80777f':warm?'#9b7753':'#7f899a';
  return topFour(FRAMES.map(frame=>{const item={...frame,color,visibleDetails:`${frame.name}；框色 ${color.toUpperCase()}，${frame.height>.65?'较高镜片轮廓':frame.height<.4?'较扁横向轮廓':'中等镜片高度'}。`};return {item,
    score:longness*frame.height*2+(1-p.angularity)*frame.angularity*1.7+p.angularity*(1-frame.angularity)*1.7+(frame.weight==='bold'?contrast:1-contrast)*1.8+(p.eyeSpacing>.25&&frame.shape==='oval'?.5:0),
    reasons:['脸部长宽、下颌线条、眼部间距与明暗对比共同用于视觉排序',frame.weight==='bold'?'轻盈板材保留适度轮廓感，避免过厚的边缘':'纤细金属降低镜框的视觉存在感'],cautions:['照片不提供镜架毫米尺寸、鼻梁适配、瞳距或处方结论']};}),limit);
}

export function hairColorIdeas(season,features){
  const iris=features.observations?.iris,target=iris?iris.lab.l:features.hair?lab(rgb(features.hair)).l:35;
  return [...season.hairColors].sort((a,b)=>Math.abs(lab(rgb(a.hex)).l-target)-Math.abs(lab(rgb(b.hex)).l-target));
}
