const el = id => document.getElementById(id);
const pct = v => (100*v).toFixed(1)+'%';
let result, index=0;
function tableRows(id,rows) {
  const body=el(id); body.replaceChildren();
  for(const values of rows) {
    const tr=body.insertRow();
    for(const value of values) tr.insertCell().textContent=value;
  }
}
function profiles(){
  const age=Number(el('age').value);
  el('ageOut').value=age;
  tableRows('profiles',result.curves[Number(el('sex').value)].map((ages,i)=>
    [['First','Second','Third'][i],...ages[age].map(pct)]));
}
function card(){
  const {row,probabilities}=result.records[index];
  el('card').textContent='Passenger '+row[0]+' · '+(row[4]===null?'Age unrecorded':'Age '+row[4])+' · Class '+row[2]+' · '+(row[3]?'Female':'Male');
  el('guesses').textContent='Estimated survival: linear '+pct(probabilities[0])+' · network '+pct(probabilities[1])+'. At 50% or higher the model predicts survival.';
  el('outcome').textContent=''; el('reveal').disabled=false;
}
el('width').onchange=()=>{el('results').hidden=true;el('status').textContent='Ready to train with '+el('width').value+' hidden neurons.';};
el('train').onclick=()=>{
  let worker;
  function finish(){worker?.terminate();el('train').disabled=false;el('width').disabled=false;}
  function failed(){finish();el('status').textContent='Training could not start. Reload the Pages site and try again.';}
  el('train').disabled=true;el('width').disabled=true;el('results').hidden=true;
  el('status').textContent='Learning from 713 passenger records…';
  try{worker=new Worker('training.js');}catch(e){failed();return;}
  worker.onerror=failed;
  worker.onmessage=({data})=>{
    if(data.epoch){el('status').textContent='Training pass '+data.epoch+' of 60';return;}
    result=data;index=0;
    tableRows('scores',['Linear model','Network · '+data.width+' neurons'].map((name,i)=>
      [name,data.correct[i]+' / '+data.records.length+' ('+pct(data.correct[i]/data.records.length)+')',data.start[i].toFixed(3)+' → '+data.end[i].toFixed(3)]));
    profiles();card();el('results').hidden=false;finish();
    el('status').textContent='Training complete. Compare your results below.';
  };
  worker.postMessage({width:Number(el('width').value)});
};
el('age').oninput=profiles;el('sex').onchange=profiles;
el('next').onclick=()=>{index=(index+1)%result.records.length;card();};
el('miss').onclick=()=>{
  for(let n=1;n<=result.records.length;n++){
    const i=(index+n)%result.records.length,r=result.records[i];
    if(+(r.probabilities[1]>=.5)!==r.row[1]){index=i;card();return;}
  }
  el('outcome').textContent='The network classified every held-out passenger correctly.';
};
el('reveal').onclick=()=>{el('outcome').textContent='Recorded outcome: '+(result.records[index].row[1]?'survived.':'did not survive.');el('reveal').disabled=true;};
