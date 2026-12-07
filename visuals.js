// Scaled SVG plots use model outputs from the training worker.
const svgNS='http://www.w3.org/2000/svg';
function shape(parent,tag,attrs,text){
  const node=document.createElementNS(svgNS,tag);
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  if(text!==undefined) node.textContent=text;
  parent.append(node);
  return node;
}
function lineGraph(id,series,selected,maximum,percent){
  const svg=document.getElementById(id);
  svg.replaceChildren();
  const last=series[series.length-1].x;
  const X=x=>58+552*x/last;
  const Y=y=>170-144*y/maximum;
  const label=(x,y,s,anchor='middle')=>shape(svg,'text',{x,y,'text-anchor':anchor},s);
  for(let i=0;i<=4;i++){
    const value=i*maximum/4, y=Y(value);
    shape(svg,'line',{x1:58,x2:610,y1:y,y2:y,stroke:'#d6dbd3'});
    label(50,y+5,percent?Math.round(value*100)+'%':value.toFixed(2),'end');
    label(X(i*last/4),192,i*last/4);
  }
  label(335,215,percent?'Passenger age (years)':'Practice on training records (passes)');
  shape(svg,'line',{x1:X(selected),x2:X(selected),y1:20,y2:170,stroke:'#788a84','stroke-dasharray':'2 3'});
  const at=series.find(p=>p.x===selected);
  ['#996026','#14665b'].forEach((color,i)=>{
    shape(svg,'polyline',{points:series.map(p=>X(p.x)+','+Y(p.y[i])).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-dasharray':i?'none':'8 5'});
    shape(svg,'circle',{cx:X(selected),cy:Y(at.y[i]),r:i?4:6,fill:i?color:'#fffdf8',stroke:color,'stroke-width':2});
  });
}
function drawNetwork(width,point){
  const svg=document.getElementById('network');
  svg.replaceChildren();
  const inputs=['Age','Recorded sex','First class?','Second class?','Age missing?'];
  const inputY=i=>44+i*36;
  const hiddenY=j=>110+(j-(width-1)/2)*Math.min(36,174/(width-1));
  function edge(x1,y1,x2,y2,w){
    shape(svg,'line',{x1,y1,x2,y2,stroke:'#287766',opacity:point ? .62 : .35,'stroke-width':point?0.7+Math.min(4,Math.abs(w))*1.15:1.3});
  }
  for(let j=0;j<width;j++){
    inputs.forEach((_,i)=>edge(133,inputY(i),323,hiddenY(j),point?.hidden[j][i]));
    edge(323,hiddenY(j),507,110,point?.output[j]);
  }
  function node(x,y,r,fill){shape(svg,'circle',{cx:x,cy:y,r,fill,stroke:'#175448','stroke-width':1.5});}
  inputs.forEach((name,i)=>{
    shape(svg,'text',{x:116,y:inputY(i)+5,'text-anchor':'end'},name);
    node(133,inputY(i),5,'#dce9e0');
  });
  for(let j=0;j<width;j++)node(323,hiddenY(j),8,'#175448');
  node(507,110,8,'#e5c391');
  shape(svg,'text',{x:522,y:108},'Survival');
  shape(svg,'text',{x:522,y:127},'estimate');
  shape(svg,'text',{x:323,y:215,'text-anchor':'middle'},width+' hidden neurons');
  document.getElementById('networkNote').textContent=point?'Pass '+point.epoch+' · Thicker connections have larger absolute weights. Each neuron combines its incoming signals. Biases are omitted for clarity.':'Read left to right. Each line carries a clue into a neuron. During training, the model learns how much weight to give each connection.';
}
