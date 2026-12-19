import {LOOKS,STARS} from './reference-library.mjs';
import {STYLE_NAMES,SHAPE_NAMES,faceProfile,selectLooks,selectStars,frameIdeas,hairColorIdeas} from './style-engine.mjs';
import {ASSETS} from './premium-assets.mjs';
import {resolveAudience,audienceMatches,AGE_NAMES,GENDER_NAMES} from './audience.mjs';
const $=id=>document.getElementById(id),text=(id,value)=>$(id).textContent=value;
const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const references=new Map(),expanded=new Set();
let current,chosenHairLength;
export function resetHairLength(){chosenHairLength=undefined;}
const illustratedLooks=LOOKS.filter(item=>ASSETS[item.id]?.image);

function visual(asset){
  if(asset.crop){
    const {left,top,width,height,sheetWidth,sheetHeight}=asset.crop;
    return `<div class="catalog-photo editorial-photo" role="img" aria-label="${escape(asset.visibleDetails)}" style="--reference-zoom:${Math.min(1,asset.aspectRatio/(2/3))};aspect-ratio:${asset.aspectRatio};background-image:url('${escape(asset.image)}');background-size:${sheetWidth/width*100}% ${sheetHeight/height*100}%;background-position:${left/(sheetWidth-width)*100}% ${top/(sheetHeight-height)*100}%"></div>`;
  }
  if(asset.framing){
    const f=asset.framing;
    return `<div class="editorial-photo reference-frame" role="img" aria-label="${escape(asset.visibleDetails)}" style="aspect-ratio:${f.aspectRatio}"><div class="catalog-photo reference-tile" style="width:${f.scale*100}%;left:${f.left*100}%;top:${f.top*100}%;aspect-ratio:${asset.aspectRatio};background-image:url('${escape(asset.image)}');background-size:${asset.columns*100}% ${asset.rows*100}%;background-position:${asset.columns>1?asset.column*100/(asset.columns-1):50}% ${asset.rows>1?asset.row*100/(asset.rows-1):50}%"></div></div>`;
  }
  if(asset.columns)return `<div class="catalog-photo editorial-photo" role="img" aria-label="${escape(asset.visibleDetails)}" style="--reference-zoom:${asset.id?.startsWith('outfit-')?Math.max(1,asset.aspectRatio/(2/3)):1};--reference-ratio:${asset.aspectRatio};aspect-ratio:${asset.aspectRatio};background-image:url('${escape(asset.image)}');background-size:${asset.columns*100}% ${asset.rows*100}%;background-position:${asset.columns>1?asset.column*100/(asset.columns-1):50}% ${asset.rows>1?asset.row*100/(asset.rows-1):50}%"></div>`;
  return `<img class="catalog-photo celebrity-photo" src="${escape(asset.image)}" alt="${escape(asset.portraitCaption||asset.name)}" loading="lazy" decoding="async">`;
}
function picture(item){
  const asset=ASSETS[item.id];if(!asset)return '';
  references.set(item.id,{item,asset});
  return `<button type="button" class="reference-visual reference-${item.category}" data-reference="${escape(item.id)}" aria-label="放大参考：${escape(item.name)}">${item.category==='makeup'?'<div class="makeup-image-window">'+visual(asset)+'</div>':visual(asset)}<span class="reference-tag" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg></span></button>`;
}
function portraitCredit(item){
  const asset=ASSETS[item.id];if(asset?.kind!=='portrait')return '';
  return `<details class="portrait-credit"><summary>肖像来源与处理说明</summary><p>${escape(asset.author)} · <a href="${escape(asset.licenseUrl)}" target="_blank" rel="noopener">${escape(asset.license)}</a></p><p>${escape(asset.modifications||'原图使用，未改变人物五官。')}</p><a href="${escape(asset.source)}" target="_blank" rel="noopener">肖像原始出处</a></details>`;
}
const hairSteps={
  halfup:'把耳部以上的头发向后固定。',
  pony:'在后颈附近扎起，保留分缝与刘海。',
  highpony:'提高固定点，避免过度拉紧。',
  bun:'在后颈附近低位盘起。',
  braid:'把头发移向一侧编合。',
};
function renderGallery(category,rows,emptyMessage='这个偏好下暂时没找到合适的图，可以换个选项试试。'){
  const gallery=$('gallery-'+category);gallery.className='gallery recommendations';
  gallery.innerHTML=rows.map(({item,reasons,cautions})=>{
    let title=item.name;
    if(category==='style')title=title.split(' · ')[0];
    if(category==='outfit'&&item.seasonId===current.season.id)title=title.replace(/^[^·]+配色 · /,'');
    const step=category==='hair'?hairSteps[item.mode]:null;
    const frameColor=category==='glasses'?'<p class="reference-note">建议框色 <i style="background:'+item.color+'"></i></p>':'';
    const styleTags=category==='style'?'<p>'+item.styleTags.map(tag=>escape(STYLE_NAMES[tag])).join(' · ')+'</p>':'';
    return `<article class="option" data-item="${escape(item.id)}">
      ${picture(item)}
      <div class="option-copy">
        <strong>${escape(title)}</strong>
        <details class="card-detail">
          <summary>查看详情</summary>
          ${styleTags}
          <p class="observed-detail">${escape(item.visibleDetails)}</p>
          ${frameColor}
          ${step?'<p>'+escape(step)+'</p>':''}
          <div class="match-reasons">${reasons.slice(0,4).map(reason=>'<p>· '+escape(reason)+'</p>').join('')}</div>
          ${cautions.map(note=>'<p>'+escape(note)+'。</p>').join('')}
          ${portraitCredit(item)}
          ${item.source?`<a class="reference-source" href="${escape(item.source)}" target="_blank" rel="noopener">查看造型出处</a>`:''}
        </details>
      </div>
    </article>`;
  }).join('');
  let more=$('more-'+category);
  if(!more){more=document.createElement('button');more.id='more-'+category;more.className='text-button more-looks';more.type='button';gallery.after(more);more.addEventListener('click',()=>{if(expanded.has(category))expanded.delete(category);else expanded.add(category);renderStyleReport(current);});}
  more.textContent=expanded.has(category)?(rows.length>4?'收起':'已显示全部'):'查看更多';more.disabled=expanded.has(category)&&rows.length<=4;more.hidden=rows.length===0;more.setAttribute('aria-expanded',String(expanded.has(category)));
  if(!rows.length)gallery.innerHTML=`<p class="hint">${escape(emptyMessage)}</p>`;
}
function section(id,lead,why,caution){text(id+'-lead',lead);text(id+'-why',why);text(id+'-caution',caution);}

export function renderStyleReport(context){
  if(context!==current)expanded.clear();
  current=context;references.clear();
  const preferences=Object.fromEntries(new FormData($('style-preferences'))),{season,features,axes,body}=context;
  const detected=resolveAudience(features,preferences),confirmed=detected.gender&&detected.ageBand,pending=features.audiencePending&&!confirmed;
  const audience={ageBand:detected.ageBand||'young',gender:detected.gender||'female'};
  const length=chosenHairLength??(audience.gender==='male'?'short':'medium');
  $('hair-length').value=preferences.hairLength=length;
  const audienceLabel=`${AGE_NAMES[audience.ageBand]} · ${GENDER_NAMES[audience.gender]}`;
  text('audience-current',pending?'正在匹配造型 · 可手动选择':`${confirmed?'模特分组':'参考分组'} · ${audienceLabel}`);
  const profile=faceProfile(features,preferences);
  const hairColors=hairColorIdeas(season,features);
  const selections=Object.fromEntries(['hair','makeup','outfit'].map(category=>{
    if(pending)return [category,[]];
    const rows=selectLooks(illustratedLooks,category,{features,axes,preferences,season,body,audience},expanded.has(category)?8:4);
    if(!confirmed)for(const row of rows)row.reasons.unshift('模特分组待确认，本图用于比较造型');
    return [category,rows];
  }));
  const proportions=profile.faceRatio>1.52?'纵向比例较长':profile.faceRatio<1.3?'横向比例较明显':'长宽比例居中';
  section('hair',`你的脸部轮廓接近${SHAPE_NAMES[profile.shape]}，${proportions}。`,'这几款参考了你的脸部线条和发质偏好，可以先挑一款平时好打理的。','想剪刘海或烫发时，先请发型师看看发旋和发流。');
  $('hair-colors').innerHTML=hairColors.map(color=>`<span><i style="background:${color.hex}"></i><b>${escape(color.name)}</b><small>${color.hex.toUpperCase()}</small></span>`).join('');
  section('makeup','喜欢轻一点的妆，可以先试一个唇色，留一点时间看看自己喜不喜欢。','这几组参考了你的肤色、眼部比例和偏好的妆感。','同一个色号上脸会有差别，有条件就先试色。');
  section('outfit',`先从${season.name}色卡里挑一个喜欢的颜色，搭你衣柜里最常穿的单品。`,
    body?'这几套也参考了全身照里的肩线、腰线和上下身比例。':'这几套参考了你的季型、脸部轮廓和穿衣偏好。可补全身照，再比较版型。',
    '衣服合不合身，试穿时看看肩线、腰线和活动起来是否舒服。');
  for(const category of ['hair','makeup','outfit'])renderGallery(category,selections[category],pending?'正在挑选适合你的造型，准备好后会自动显示。也可以在「色彩」里手动选择分组。':undefined);
  section('style','看到喜欢的造型，可以只借一个颜色或一条线条。','这里参考了你喜欢的风格和常用场景。','点开卡片可以看对应造型和来源。');
  $('style-report').hidden=pending||audience.gender!=='female'||audience.ageBand==='senior'||!confirmed;
  document.querySelector('.module-nav a[href="#style-report"]').hidden=$('style-report').hidden;
  renderGallery('style',confirmed&&audience.gender==='female'&&audience.ageBand!=='senior'?selectStars(STARS,preferences,axes,features,expanded.has('style')?8:4):[],pending?'正在匹配适合你的风格参考…':undefined);
  section('glasses','有喜欢的框形，可以带着这页去试戴。','这些框形参考了你的脸部线条、眼距和整体对比。','试戴时也留意鼻梁、镜腿是否舒服，尺寸和瞳距以实测为准。');
  renderGallery('glasses',frameIdeas(features,axes,preferences,expanded.has('glasses')?8:4));
}
$('style-preferences').addEventListener('submit',event=>event.preventDefault());
$('style-preferences').addEventListener('change',()=>{expanded.clear();if(current)renderStyleReport(current);});
$('hair-length').addEventListener('change',event=>{
  chosenHairLength=event.target.value;
  expanded.clear();
  if(current)renderStyleReport(current);
});
for(const id of ['audience-age','audience-gender'])$(id).addEventListener('change',()=>{expanded.clear();if(current)renderStyleReport(current);});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-reference]');if(!button)return;
  const reference=references.get(button.dataset.reference);if(!reference)return;
  $('preview-visual').innerHTML=visual(reference.asset);
  text('preview-title',reference.item.category==='style'?reference.item.name.split(' · ')[0]:reference.item.name);text('preview-copy',reference.asset.kind==='portrait'?reference.asset.portraitCaption:reference.asset.visibleDetails);$('reference-preview').showModal();
});
