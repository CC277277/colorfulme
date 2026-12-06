import {clamp,hex,lab} from './color-engine.mjs';
const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
const rgbMean=values=>[0,1,2].map(c=>mean(values.map(rgb=>rgb[c])));

export function observeStyle(image,points,base){
  const {width:w,height:h,data}=image;
  const point=i=>({x:points[i].x*w,y:points[i].y*h});
  const distance=(a,b)=>Math.hypot(point(a).x-point(b).x,point(a).y-point(b).y);
  const angle=(a,b,c)=>{const A=point(a),B=point(b),C=point(c),u=[A.x-B.x,A.y-B.y],v=[C.x-B.x,C.y-B.y];return Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)),-1,1))*180/Math.PI;};
  const cheek=distance(234,454),forehead=distance(21,251),jaw=distance(172,397);
  const jawAngle=mean([angle(132,172,136),angle(361,397,365)]);
  const geometry={faceRatio:distance(10,152)/cheek,foreheadRatio:forehead/cheek,jawRatio:jaw/cheek,
    taper:(forehead-jaw)/cheek,angularity:clamp((jaw/forehead-.72)/.25,0,1)*.65+clamp((170-jawAngle)/28,0,1)*.35,jawAngle,
    eyeSpacing:distance(133,362)/cheek,eyeOpenness:mean([distance(159,145)/distance(33,133),distance(386,374)/distance(263,362)]),
    mouthRatio:distance(61,291)/cheek};

  const raw=base.rawSkin.match(/\w\w/g).map(c=>parseInt(c,16)),corrected=base.skin.match(/\w\w/g).map(c=>parseInt(c,16));
  const gains=raw.map((value,i)=>clamp(corrected[i]/Math.max(1,value),.7,1.4));
  const eyes=[[468,[469,470,471,472],[33,133,159,145]],[473,[474,475,476,477],[263,362,386,374]]].map(([centerId,rim,edges])=>{
    if(!points[centerId])return null;
    const center=point(centerId),radius=mean(rim.map(i=>distance(centerId,i)));
    if(radius<4)return null;
    const top=Math.min(...edges.map(i=>point(i).y)),bottom=Math.max(...edges.map(i=>point(i).y)),samples=[];
    for(let y=Math.max(0,Math.ceil(center.y-radius*.86),Math.ceil(top));y<=Math.min(h-1,center.y+radius*.86,bottom);y++){
      for(let x=Math.max(0,Math.ceil(center.x-radius*.86));x<=Math.min(w-1,center.x+radius*.86);x++){
        const r=Math.hypot(x-center.x,y-center.y)/radius,offset=(y*w+x)*4;
        if(r<.45||r>.86||data[offset+3]<241)continue;
        const rgb=Array.from(data.slice(offset,offset+3));if(Math.max(...rgb)>245)continue;
        samples.push(rgb.map((v,i)=>clamp(v*gains[i],0,255)));
      }
    }
    if(samples.length<18)return null;
    samples.sort((a,b)=>lab(a).l-lab(b).l);const cut=Math.floor(samples.length*.15);
    return {rgb:rgbMean(samples.slice(cut,samples.length-cut)),pixels:samples.length};
  });
  const valid=eyes.filter(Boolean),consistent=valid.length===2&&Math.abs(lab(valid[0].rgb).l-lab(valid[1].rgb).l)<14;
  const iris=consistent?rgbMean(valid.map(eye=>eye.rgb)):null,irisLab=iris?lab(iris):null;
  const chroma=irisLab?Math.hypot(irisLab.a,irisLab.b):null;
  return {geometry,iris:iris?{color:hex(iris),lab:irisLab,chroma,hue:(Math.atan2(irisLab.b,irisLab.a)*180/Math.PI+360)%360,hueReliable:chroma>=6&&base.corrected,pixels:valid.reduce((sum,eye)=>sum+eye.pixels,0)}:null,
    limits:[...(!consistent?['虹膜环带像素不足或双眼取样差异较大，不据此判断瞳色冷暖。']:chroma<6?['虹膜较暗或色度低，只参考明暗，不强行判断虹膜色相。']:!base.corrected?['照片缺少光线参考，虹膜色相不用于精细配色。']:[]),'轮廓比例来自正面照片；不是三维头骨、真实发际线或身体尺寸测量。']};
}
