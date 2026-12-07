export const AGE_NAMES={young:'29 岁及以下',mature:'30–49 岁',senior:'50 岁及以上'};
export const GENDER_NAMES={female:'女性风格',male:'男性风格'};
export function audiencePrediction(prediction){
 const age=prediction?.age,probability=prediction?.genderProbability;
 const ageBand=!Number.isFinite(age)||age<0?null:age<30?'young':age<50?'mature':'senior';
 const gender=Number.isFinite(probability)&&probability>=.98&&['male','female'].includes(prediction.gender)?prediction.gender:null;
 return {ageBand,gender};
}
export function resolveAudience(features,preferences={}){
 return {ageBand:preferences.ageBand&&preferences.ageBand!=='auto'?preferences.ageBand:features.audience?.ageBand,gender:preferences.gender&&preferences.gender!=='auto'?preferences.gender:features.audience?.gender};
}
export function audienceMatches(item,audience){
 const target=item.audience||{gender:'female',ageBands:['young','mature']};
 return (!audience.gender||target.gender===audience.gender)&&(!audience.ageBand||target.ageBands.includes(audience.ageBand));
}
let modelPromise;
export async function inferAudience(face){
 if(!modelPromise)modelPromise=(async()=>{
  if(!window.faceapi)throw Error('年龄与性别风格模型未加载');
  const modelFolder=new URL('./demographics',import.meta.url).href;
  await Promise.all([window.faceapi.nets.ageGenderNet.loadFromUri(modelFolder),window.faceapi.nets.tinyFaceDetector.loadFromUri(modelFolder),window.faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelFolder)]);
 })().catch(error=>{modelPromise=null;throw error;});
 await modelPromise;
 return audiencePrediction(await window.faceapi.detectSingleFace(face,new window.faceapi.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.5})).withFaceLandmarks(true).withAgeAndGender());
}
