import {extractFeatures,rankSeasons,DRAPES} from './color-engine.mjs';
import {SEASONS} from './season-data.mjs';
import {renderStyleReport,resetHairLength} from './style-report.mjs';
import {observeStyle} from './face-observations.mjs';
import {observeBody} from './body-observations.mjs';
import {inferAudience,AGE_NAMES,GENDER_NAMES} from './audience.mjs';
import {showReport,setReportReady} from './mobile-ui.mjs';

const $=id=>document.getElementById(id);
const text=(id,value)=>$(id).textContent=value;
const state={run:0,url:null,file:null,features:null,report:null,answers:{},drapeAnswers:{},drape:0,crop:null,sample:false};
let modelPromise,queue=Promise.resolve();
const bodyState={run:0,url:null,observations:null};
let posePromise,poseQueue=Promise.resolve();
const photoFormats=/^image\/(?:jpeg|png|webp|hei[cf](?:-sequence)?)$/i;
const photoExtension=/\.(?:jpe?g|png|webp|hei[cf])$/i;
const validPhoto=file=>file&&file.size<=25*1024*1024&&(photoFormats.test(file.type)||(!file.type&&photoExtension.test(file.name)));

function clearBody(){
  bodyState.run++;bodyState.observations=null;
  if(bodyState.url)URL.revokeObjectURL(bodyState.url);bodyState.url=null;
  $('body-preview').removeAttribute('src');$('body-preview-window').hidden=true;$('body-remove').hidden=true;$('body-error').hidden=true;
  text('body-status','照片最大 25 MB。');
  updateReport();
}

async function analyzeBody(file){
  clearBody();const run=bodyState.run;
  try{
    if(!validPhoto(file))throw Error('请选择 25 MB 以内的 JPG、PNG、WebP 或 HEIC 全身照。');
    const image=new Image(),url=URL.createObjectURL(file);image.src=url;
    try{await image.decode();}catch{URL.revokeObjectURL(url);throw Error('无法读取全身照，请改用清晰的 JPG 或 PNG 文件。');}
    if(run!==bodyState.run){URL.revokeObjectURL(url);return;}
    bodyState.url=url;$('body-preview').src=url;$('body-preview-window').hidden=false;$('body-remove').hidden=false;
    const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    text('body-status','正在看看哪些版型更衬你的比例…');
    const task=poseQueue.then(async()=>{
      if(run!==bodyState.run)return;
      if(!posePromise)posePromise=Promise.resolve().then(async()=>{
        if(typeof window.Pose!=='function')throw Error('全身模型未加载，请重启启动文件后刷新页面。');
        const model=new window.Pose({locateFile:name=>new URL('./pose/'+name,import.meta.url).href});
        model.setOptions({modelComplexity:0,smoothLandmarks:false,enableSegmentation:false,minDetectionConfidence:.6});
        await model.initialize();return model;
      }).catch(error=>{posePromise=null;throw error;});
      const model=await posePromise;let result;model.reset();model.onResults(value=>result=value);
      await model.send({image:canvas});return result?.poseLandmarks;
    });
    poseQueue=task.catch(()=>{});
    const points=await task;if(run!==bodyState.run)return;
    bodyState.observations=observeBody(points);updateReport();
    text('body-status','穿搭建议已更新，可以挑一套喜欢的试试。');
  }catch(error){
    if(run!==bodyState.run)return;
    text('body-error',error.message||'全身照分析未完成，请重新选择。');$('body-error').hidden=false;
    text('body-status','');
  }
}

function setAnalysisStep(step,label=''){
  $('analysis-loading').hidden=!step;
  $('photo-status').hidden=!!step;
  if(!step)return;
  $('analysis-progress').value=step-1;
  text('analysis-step-title',label);
  text('analysis-step-count',`第 ${step} / 3 步`);
  text('analysis-step-note',step===3?'最后一步，完成后就能看报告。':'首次分析需要加载模型，可能稍慢。');
}

function getModel(){
  if(!modelPromise)modelPromise=Promise.resolve().then(async()=>{
    if(typeof window.FaceMesh!=='function')throw Error('人脸模型未加载，请通过启动文件打开网站后刷新。');
    const model=new window.FaceMesh({locateFile:name=>new URL('./vendor/'+name,import.meta.url).href});
    model.setOptions({maxNumFaces:2,refineLandmarks:true,minDetectionConfidence:.6});
    await model.initialize();
    return model;
  }).catch(error=>{modelPromise=null;throw error;});
  return modelPromise;
}

function detect(canvas){
  const task=queue.then(async()=>{
    const model=await getModel();let result;
    model.reset();
    model.onResults(value=>{result=value;});
    await model.send({image:canvas});
    if(!result)throw Error('人脸识别未完成，请刷新后重新选择照片。');
    return result.multiFaceLandmarks||[];
  });
  queue=task.catch(()=>{});return task;
}

async function analyze(file,sample=false){
  const run=++state.run;
  if(state.file!==file){
    document.querySelector('[name=ageBand]').value='auto';
    document.querySelector('[name=gender]').value='auto';
    resetHairLength();
  }
  if(state.file&&state.file!==file)clearBody();
  state.file=file;state.features=null;state.report=null;state.answers={};state.drapeAnswers={};state.drape=0;state.crop=null;state.sample=sample;
  setReportReady(false);renderDrape();
  $('report').hidden=true;$('photo-error').hidden=true;text('save-status','');
  $('sample-button').disabled=true;
  try{
    setAnalysisStep(1,sample?'正在准备示例照片…':'正在读取照片…');
    if(sample){
      const response=await fetch('./assets/sample-portrait.webp');
      if(!response.ok)throw Error('示例照片加载失败');
      const blob=await response.blob();
      if(run!==state.run)return;
      state.file=file=new File([blob],'sample.webp',{type:'image/webp'});
    }
    if(!validPhoto(file))throw Error('请选择 25 MB 以内的 JPG、PNG、WebP 或 HEIC 照片。');
    const image=new Image(),url=URL.createObjectURL(file);image.src=url;
    try{await image.decode();}catch{URL.revokeObjectURL(url);throw Error('无法读取图片，请改用清晰的 JPG 或 PNG 文件。');}
    if(run!==state.run){URL.revokeObjectURL(url);return;}
    if(state.url)URL.revokeObjectURL(state.url);state.url=url;
    $('selfie').src=url;$('selfie').hidden=false;$('upload-empty').hidden=true;
    $('photo-window').hidden=false;
    const canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);
    const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0,canvas.width,canvas.height);
    setAnalysisStep(2,'正在看看哪些颜色更衬你…');
    $('analysis-loading').scrollIntoView({block:'nearest'});
    const faces=await detect(canvas);if(run!==state.run)return;
    const imageData=context.getImageData(0,0,canvas.width,canvas.height);
    const features=extractFeatures(imageData,faces);
    features.observations=observeStyle(imageData,faces[0],features);
    const p=faces[0],left=Math.max(0,(p[234].x-.12)*canvas.width),top=Math.max(0,(p[10].y-.1)*canvas.height);
    const right=Math.min(canvas.width,(p[454].x+.12)*canvas.width),bottom=Math.min(canvas.height,(p[152].y+.06)*canvas.height);
    const crop=document.createElement('canvas');crop.width=360;crop.height=Math.round(360*(bottom-top)/(right-left));
    crop.getContext('2d').drawImage(canvas,left,top,right-left,bottom-top,0,0,crop.width,crop.height);state.crop=crop.toDataURL('image/jpeg',.9);
    setAnalysisStep(3,'正在为你挑选配色和造型参考…');
    try{features.audience=await inferAudience(canvas);}catch{features.audience={ageBand:null,gender:null};}
    if(run!==state.run)return;
    text('audience-status',`照片估计为 ${AGE_NAMES[features.audience.ageBand]||'年龄待确认'} · ${GENDER_NAMES[features.audience.gender]||'风格待确认'}，可手动选择。`);
    state.features=features;updateReport();renderDrape();setReportReady(true);
    text('photo-status','你的报告准备好了。');
    setAnalysisStep(0);
    if($('drape-panel').open)$('drape-panel').scrollIntoView({block:'start'});
    else $('resume-report').scrollIntoView({block:'center'});
  }catch(error){
    if(run!==state.run)return;
    text('photo-error',error.message||'分析未完成，请换一张自然光正脸照。');$('photo-error').hidden=false;
    text('photo-status','');
    setAnalysisStep(0);
  }finally{if(run===state.run)$('sample-button').disabled=false;}
}

function axisName(axis,value){
  if(Math.abs(value)<.22)return {warmth:'接近中性',depth:'中等深浅',clarity:'中等清柔'}[axis];
  return {warmth:value>0?'偏暖方向':'偏冷方向',depth:value>0?'偏深方向':'偏浅方向',clarity:value>0?'清亮方向':'柔和方向'}[axis];
}

function colorCards(season,comparison){
  const colors=[...season.palette.map(color=>({...color,tag:'优先试色'})),...season.neutrals.map(color=>({...color,tag:'基础搭配'})),...(comparison?.palette||[]).map(color=>({...color,tag:'对照尝试'}))];
  const cards=new Map();
  for(const color of colors){
    const key=color.hex.toUpperCase(),existing=cards.get(key);
    if(existing)existing.tag+=' · '+color.tag;
    else cards.set(key,color);
  }
  return [...cards.values()];
}

function updateReport(){
  if(!state.features)return;
  const f=state.features,r=rankSeasons(f,state.answers),s=r.primary;
  const reviewed=Object.keys(state.answers).length===DRAPES.length;
  const stage=reviewed&&r.answered<4?'已完成自测':r.stage;
  state.report={...r,stage};
  text('report-stage',(state.sample?'示例 · ':'')+stage);
  text('profile-name',s.name);text('profile-en',s.en);text('profile-style',s.styleName);
  let impression='';
  if(f.hair&&f.observations?.iris){
    if(f.contrast<.4)impression='这张照片里，你的肤发和眼部明暗过渡偏柔。';
    if(f.contrast>.7)impression='这张照片里，你的整体明暗对比较鲜明。';
  }
  const neighbor=r.ambiguous?`也可以顺手试试${r.candidates[1].season.name}的颜色。`:'';
  text('profile-desc',impression+s.styleNote+neighbor);
  $('profile-swatches').innerHTML=s.palette.map(color=>`<span style="background:${color.hex}" title="${color.name}"></span>`).join('');
  $('basis').innerHTML=Object.entries(r.axes).map(([axis,value])=>`<span>${axisName(axis,value)}</span>`).join('')+`<span>${r.answered}/${DRAPES.length} 组有色布偏向</span>`;
  $('candidates').innerHTML=r.candidates.map(({season},i)=>`<article class="candidate"><small>${i===0?'主要候选':'相邻候选 '+i}</small><b>${season.name}</b><p>${season.en} · ${season.oneLiner}</p><div class="mini-colors">${season.palette.map(color=>`<i style="background:${color.hex}" title="${color.name}"></i>`).join('')}</div></article>`).join('');
  $('photo-warnings').innerHTML=f.warnings.map(warning=>`<p class="quality-warning">${warning}</p>`).join('');
  const reviewNote=r.answered?'你看出差别的色布选项已用于更新配色建议。':reviewed?'这一轮看不出明显差别，可以先试照片推荐的颜色。':'想多确认一下，可以回首页做色布对照自测。';
  text('analysis-reasons',`本次观察为${axisName('warmth',r.axes.warmth)}、${axisName('depth',r.axes.depth)}、${axisName('clarity',r.axes.clarity)}。季型参考了肤色、发色和眼部的明暗。${reviewNote}`);
  text('analysis-numbers',`肤色 L* ${f.skinLab.l.toFixed(1)} · h° ${f.hue.toFixed(1)} · C* ${f.chroma.toFixed(1)} · 光线参考${f.corrected?'已采用':'不足'}。这些是照片观测值，不是仪器测色结果。`);
  const opposite=SEASONS.find(candidate=>candidate.id==={spring:'cool-winter',summer:'warm-autumn',autumn:'cool-summer',winter:'warm-spring'}[s.family]);
  text('color-lead',`${s.name}方向可以先从${s.palette.slice(0,3).map(color=>color.name).join('、')}开始。用${s.neutrals[0].name}和${s.neutrals[1].name}作为基础色，先比较靠近脸部的效果。`);
  text('color-why',`${s.oneLiner}；相邻候选${r.candidates[1].season.name}的颜色也值得一起比较。`);
  text('color-caution','对照色与当前候选的冷暖或清柔差异较大，用来观察差别，不代表任何颜色都不能穿。');
  const cards=colorCards(s,opposite);
  $('gallery-color').replaceChildren(...cards.map(color=>{
    const button=document.createElement('button');button.type='button';button.className='option color-option';
    button.innerHTML=`<div class="palette-swatch" style="background:${color.hex}"><span>${color.hex.toUpperCase()}</span></div><div class="option-copy"><span class="tag ${color.tag==='对照尝试'?'caution':''}">${color.tag}</span><strong>${color.name}</strong></div>`;
    button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(color.hex);text('color-gallery-note','已复制 '+color.hex.toUpperCase());}catch{text('color-gallery-note',color.name+' · '+color.hex.toUpperCase());}});return button;
  }));
  renderStyleReport({season:s,features:f,axes:r.axes,body:bodyState.observations});
}

function renderDrape(){
  const container=$('drape-test');
  container.hidden=!state.features;
  if(container.hidden){
    container.replaceChildren();
    text('drape-intro','选一张正脸照，就能比较不同颜色衬不衬气色。');
    return;
  }
  text('drape-intro','选更衬气色的一边，帮你复核照片初测的季型。');
  const test=DRAPES[state.drape],answer=state.drapeAnswers[test.id];
  const last=state.drape===DRAPES.length-1;
  container.innerHTML=`
    <div class="drape-head">
      <h3 id="drape-question" tabindex="-1">${test.question}</h3>
      <span class="hint">${state.drape+1} / ${DRAPES.length}</span>
    </div>
    <div class="drape-pair">${['left','right'].map(side=>`
      <button type="button" class="drape-option" style="background:${test[side].color}" data-drape="${side}" aria-pressed="${answer?.side===side}">
        <img src="${state.crop}" alt="${test[side].name}背景下的同一张照片">
        <span>${test[side].name}</span>
      </button>`).join('')}</div>
    <button class="text-button drape-skip" type="button" data-drape="skip" aria-pressed="${answer?.side==='skip'}">看不出差别</button>
    <div class="drape-actions">
      ${state.drape>0?'<button class="text-button" type="button" id="drape-prev">上一组</button>':''}
      <button class="button" type="button" id="drape-next" ${answer?'':'disabled'}>${last?'复核并查看报告':'下一组'}</button>
    </div>
    <button class="button secondary report-entry" type="button" id="drape-report">跳过自测，先看报告</button>`;
  const next=$('drape-next'),choices=container.querySelectorAll('[data-drape]');
  for(const button of choices)button.addEventListener('click',()=>{
    const side=button.dataset.drape;
    state.drapeAnswers[test.id]={axis:test.axis,value:side==='skip'?null:test[side].value,side};
    for(const choice of choices)choice.setAttribute('aria-pressed',String(choice===button));
    next.disabled=false;
  });
  if(state.drape>0)$('drape-prev').onclick=()=>moveDrape(-1);
  $('drape-report').onclick=showReport;
  next.onclick=()=>{
    if(!last){moveDrape(1);return;}
    state.answers={...state.drapeAnswers};
    updateReport();showReport();
  };
}

function moveDrape(direction){
  state.drape+=direction;
  renderDrape();
  $('drape-question').focus({preventScroll:true});
  $('drape-question').scrollIntoView({block:'nearest'});
}

function saveCard(){
  if(!state.report)return;
  const r=state.report,s=r.primary,canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1400;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#faf7f3';ctx.fillRect(0,0,1080,1400);
  function write(value,x,y,size=30,color='#302d34'){ctx.fillStyle=color;ctx.font=`${size}px "Microsoft YaHei",sans-serif`;ctx.fillText(value,x,y);}
  function wrap(value,y){let line='';for(const char of value){if(ctx.measureText(line+char).width>900){write(line,80,y,28);line='';y+=44;}line+=char;}if(line)write(line,80,y,28);return y+50;}
  write('tone me · 个人色彩报告',80,95,30,'#986878');write(s.name,80,205,76);write(`${s.en} · ${s.styleName}`,80,265,34);
  write((state.sample?'示例照片 · ':'')+r.stage+' · 相邻候选 '+r.candidates.slice(1).map(item=>item.season.name).join(' / '),80,330,27);
  ctx.font='28px "Microsoft YaHei",sans-serif';wrap(s.oneLiner,390);
  write('推荐色与基础色',80,480,32);
  colorCards(s).forEach((color,i)=>{const x=80+i%4*235,y=520+Math.floor(i/4)*185;ctx.fillStyle=color.hex;ctx.fillRect(x,y,210,110);write(color.name,x,y+150,26);});
  write('染发参考',80,940,32);s.hairColors.forEach((color,i)=>{const x=80+i*315;ctx.fillStyle=color.hex;ctx.fillRect(x,980,290,90);write(color.name,x,1115,26);});
  write('冷暖、深浅、清柔需结合真实衣物试色。',80,1230,26,'#736c75');write('照片初测尚无独立准确率验证，结果供配色参考。',80,1280,26,'#736c75');
  canvas.toBlob(blob=>{if(!blob){text('save-status','色卡暂时存不了，可以先截图留存。');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`我的色彩报告-${s.name}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);text('save-status','色卡已生成，下次试衣时可以拿出来比一比。');},'image/png');
}

function onPhotoSelected(id,handler){
  $(id).addEventListener('change',event=>{const file=event.target.files[0];event.target.value='';if(file)void handler(file);});
}
for(const id of ['photo-camera','photo-input'])onPhotoSelected(id,analyze);
$('body-select').addEventListener('click',()=>$('body-input').click());
for(const id of ['body-camera','body-input'])onPhotoSelected(id,analyzeBody);
$('body-remove').addEventListener('click',clearBody);
$('sample-button').addEventListener('click',()=>analyze(null,true));
$('save-report').addEventListener('click',saveCard);
document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{const gallery=$('gallery-'+button.dataset.gallery);gallery.scrollBy({left:Number(button.dataset.shift)*250,behavior:'smooth'});}));
