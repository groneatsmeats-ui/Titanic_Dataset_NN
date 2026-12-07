importScripts('passengers.js');

// Each row stores passenger ID, outcome, class, recorded sex, and age.
function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
const shuffle = random(1912);
const ordered = passengers.slice();
for (let i = ordered.length - 1; i > 0; i--) {
  const j = Math.floor(shuffle() * (i + 1));
  [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
}
const train = ordered.slice(0, 713);
const test = ordered.slice(713);
const ages = train.map(r => r[4]).filter(a => a !== null).sort((a,b) => a-b);
const median = (ages[Math.floor((ages.length-1)/2)] + ages[Math.floor(ages.length/2)])/2;
function inputs(r) {
  return [((r[4] ?? median)-30)/20, r[3], +(r[2]===1), +(r[2]===2), +(r[4]===null), 1];
}
const sigmoid = z => 1/(1+Math.exp(-z));
const dot = (a,b) => a.reduce((sum,v,i) => sum+v*b[i],0);
function model(width) {
  const rng = random(53);
  const weights = n => Array.from({length:n}, () => (rng()-.5)*.8);
  const hidden = Array.from({length:width}, () => weights(6));
  const output = weights(width ? width+1 : 6);
  function forward(x) {
    const h = width ? [...hidden.map(w => Math.tanh(dot(w,x))),1] : x;
    return {h,p:sigmoid(dot(output,h))};
  }
  function step(x,y,rate) {
    const {h,p} = forward(x);
    const error = p-y;
    hidden.forEach((w,j) => {
      const gradient = error*output[j]*(1-h[j]*h[j]);
      w.forEach((v,i) => {w[i] -= rate*gradient*x[i];});
    });
    output.forEach((v,i) => {output[i] -= rate*error*h[i];});
  }
  return {hidden, output, step, predict:x => forward(x).p};
}
self.onmessage = ({data:{width}}) => {
  const models = [model(0),model(width)];
  const examples = train.map(r => [inputs(r),r[1]]);
  const rng = random(17);
  const losses = () => models.map(m => examples.reduce((s,[x,y]) => {
    const p = Math.max(1e-9,Math.min(1-1e-9,m.predict(x)));
    return s-Math.log(y?p:1-p);
  },0)/examples.length);
  const start = losses();
  const history = [];
  function capture(epoch, loss) {
    history.push({epoch, loss, hidden:models[1].hidden.map(w=>w.slice()), output:models[1].output.slice()});
  }
  capture(0,start);
  for (let epoch=1;epoch<=60;epoch++) {
    for(let i=examples.length-1;i>0;i--) {
      const j=Math.floor(rng()*(i+1));
      [examples[i],examples[j]]=[examples[j],examples[i]];
    }
    const rate=.035/(1+epoch/30);
    for(const [x,y] of examples) for(const m of models) m.step(x,y,rate);
    if(epoch%5===0) {
      capture(epoch,losses());
      self.postMessage({epoch});
    }
  }
  const records = test.map(row => ({row, probabilities:models.map(m=>m.predict(inputs(row)))}));
  const correct = models.map((_,i)=>records.filter(r=>+(r.probabilities[i]>=.5)===r.row[1]).length);
  const curves = [0,1].map(sex => [1,2,3].map(cls => Array.from({length:81},(_,age)=>
    models.map(m=>m.predict(inputs([0,0,cls,sex,age]))))));
  self.postMessage({records,correct,curves,start,end:history[history.length-1].loss,width,history});
};
