const start=document.getElementById('start');
const report=document.getElementById('report');
const retake=document.getElementById('retake');
const resume=document.getElementById('resume-report');
const drapePanel=document.getElementById('drape-panel');
const links=[...document.querySelectorAll('.module-nav a')];
const panels=[...document.querySelectorAll('[data-report-panel]')];

function selectPanel(id){
  for(const panel of panels)panel.hidden=panel.dataset.reportPanel!==id;
  for(const link of links){
    if(link.hash==='#'+id)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo({top:0,behavior:'instant'});
}

export function showReport(){
  drapePanel.open=false;
  start.hidden=true;
  report.hidden=false;
  retake.hidden=false;
  resume.hidden=false;
  selectPanel('color-report');
  report.focus({preventScroll:true});
}

export function setReportReady(ready){
  resume.hidden=!ready;
}

function showStart(){
  report.hidden=true;
  start.hidden=false;
  retake.hidden=true;
}

retake.addEventListener('click',()=>{
  showStart();
  window.scrollTo({top:0,behavior:'instant'});
  start.querySelector('[data-file-input]').focus({preventScroll:true});
});
document.getElementById('do-drape').addEventListener('click',()=>{
  showStart();
  drapePanel.open=true;
  drapePanel.scrollIntoView({block:'start'});
  drapePanel.querySelector('summary').focus({preventScroll:true});
});
resume.addEventListener('click',showReport);

for(const link of links){
  link.addEventListener('click',event=>{
    event.preventDefault();
    selectPanel(link.hash.slice(1));
  });
}
for(const button of document.querySelectorAll('[data-file-input]')){
  button.addEventListener('click',()=>document.getElementById(button.dataset.fileInput).click());
}
