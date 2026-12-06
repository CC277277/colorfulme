export function observeBody(points){
  const required=[0,11,12,23,24,27,28,29,30];
  if(!points||required.some(i=>!points[i]||!Number.isFinite(points[i].x)||!Number.isFinite(points[i].y)||(points[i].visibility??0)<.55||points[i].x<.02||points[i].x>.98||points[i].y<.01||points[i].y>.99))throw Error('未识别到完整站姿，请让头部、双肩、髋部和双脚完整入镜。');
  if(Math.abs(points[11].y-points[12].y)>.07||Math.abs(points[23].y-points[24].y)>.07)throw Error('身体倾斜较多，请用正面自然站姿重新拍摄。');
  const shoulder=Math.abs(points[11].x-points[12].x),hip=Math.abs(points[23].x-points[24].x);
  const top=(points[11].y+points[12].y)/2,pelvis=(points[23].y+points[24].y)/2,ankle=(points[27].y+points[28].y)/2;
  if(shoulder<.05||hip<.05||pelvis-top<.1||ankle-pelvis<.15||points[0].y>=top)throw Error('全身关键点不够清楚，请换一张正面自然站立照，避免侧身、坐姿或遮挡。');
  return {shoulderHip:shoulder/hip,legTorso:(ankle-pelvis)/(pelvis-top)};
}
