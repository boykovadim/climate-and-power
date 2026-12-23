const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let changeScene=()=>{};
try{changeScene=makeLandscape(document.querySelector('#land'))}
catch(error){document.querySelector('#fallback').hidden=false;document.querySelector('.camera').hidden=true}
const situations=[
  'Короткий сезон сжимает окно полевых работ. На макете часть пашни ещё под снегом.',
  'При более длинном сезоне остаётся больше времени на работы. Устройство поселения остаётся тем же.',
  'Судно на реке показывает второй источник ресурсов. Торговля связывает то же поселение с внешним рынком.'
];
const scenarios=[...document.querySelectorAll('[data-mode]')];
function selectScenario(index){
  scenarios.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
  document.querySelector('#scenario').textContent=situations[index]+' Условия показаны качественно.';
  changeScene(index);
}
scenarios.forEach((button,index)=>button.onclick=()=>selectScenario(index));
selectScenario(0);
const places=[
  {name:'Великий Новгород',point:[58.522,31.273],period:'До 1478 года',argument:0,body:'Торговый город на севере Руси. Вече и выборные должности ограничивали власть князя в условиях непростого земледелия.'},
  {name:'Москва',point:[55.752,37.617],period:'1649 год',argument:1,body:'Соборное уложение закрепило бессрочный сыск беглых крестьян. Военная служба и интересы землевладельцев помогают объяснить содержание закона.'},
  {name:'Архангельск',point:[64.543,40.537],period:'Конец XVI — первая половина XVII века',argument:2,body:'Северный порт связывал московских купцов с внешним рынком. Доходы зависели от торговых маршрутов и правил обмена наряду с сельским хозяйством.'},
  {name:'Санкт-Петербург',point:[59.932,30.303],period:'1861–1864 годы',argument:5,body:'Из имперской столицы исходили решения об отмене крепостного права и учреждении земств. Правовые институты изменились при прежней сезонности полевых работ.'}
];
const map=L.map('map',{scrollWheelZoom:false});
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);
const bounds=L.latLngBounds(places.map(item=>item.point));
map.fitBounds(bounds,{padding:[38,38],maxZoom:5});
const route=L.polyline([places[1].point,[59.219,39.89],[62.089,42.9],places[2].point],{color:'#a6472d',weight:3,dashArray:'6 8',interactive:false,opacity:.45}).addTo(map);
const list=document.querySelector('#places');
const buttons=[],markers=[];
places.forEach((item,index)=>{
  const pin=L.divIcon({className:'map-pin',html:String(index+1),iconSize:[36,36],iconAnchor:[18,18]});
  const mark=L.marker(item.point,{icon:pin,title:item.name,alt:item.name}).addTo(map);
  mark.on('click',()=>selectPlace(index,true));
  markers.push(mark);
  const button=document.createElement('button');
  button.textContent='0'+(index+1)+'   '+item.name;
  button.onclick=()=>selectPlace(index,true);
  list.append(button);
  buttons.push(button);
});
function selectPlace(index,focus){
  const item=places[index];
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
  markers.forEach((mark,i)=>mark.getElement()?.classList.toggle('active',i===index));
  document.querySelector('#period').textContent=item.period;
  document.querySelector('#place').textContent=item.name;
  document.querySelector('#evidence').textContent=item.body;
  document.querySelector('#read-case').href='#argument-'+item.argument;
  route.setStyle({opacity:index===2?.95:.35});
  if(focus)map.flyTo(item.point,6,{animate:!reduced,duration:1.25});
}
document.querySelector('#reset').onclick=()=>map.flyToBounds(bounds,{padding:[38,38],maxZoom:5,animate:!reduced});
document.querySelector('#read-case').onclick=event=>{document.querySelector(event.currentTarget.hash).open=true};
selectPlace(0,false);
document.querySelector('#intro').textContent=essay.intro;
document.querySelector('#conclusion').textContent=essay.end;
for(const [index,[title,, ,body]] of essay.items.entries()){
  const item=document.createElement('details');
  item.className='argument';
  item.id='argument-'+index;
  const heading=document.createElement('summary');
  heading.textContent=title;
  const text=document.createElement('p');
  text.textContent=body;
  item.append(heading,text);
  document.querySelector('#arguments').append(item);
}
for(const [label,url] of essay.sources){
  const li=document.createElement('li'),a=document.createElement('a');
  a.href=url;
  a.textContent=label;
  li.append(a);
  document.querySelector('#sources ol').append(li);
}
