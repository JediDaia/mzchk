'use strict';
const $ = id => document.getElementById(id);
const signs = ['Козерог','Водолей','Рыбы','Овен','Телец','Близнецы','Рак','Лев','Дева','Весы','Скорпион','Стрелец'];
// Paths keep zodiac signs monochrome even on phones with emoji fonts.
const symbols = [
  'M-22 -19Q-15 -25 -13 -13L-7 12L1 -17Q6 -27 8 -13L11 7C14 25 30 9 21 2Q12 -4 5 13Q1 22 -9 22',
  'M-23 0L-12 -10L-8 -2L4 -12L8 -4L21 -14M-23 15L-12 5L-8 13L4 3L8 11L21 1',
  'M-17 -21Q4 0 -17 21M17 -21Q-4 0 17 21M-18 0H18',
  'M-14 0C-37 -25 0 -35 0 0V22V0C0 -35 37 -25 14 0',
  'M-21 -21Q-16 -6 0 -6T21 -21M0 -6A14 14 0 1 0 .1 -6',
  'M-18 -21Q0 -14 18 -21M-18 21Q0 14 18 21M-10 -18V18M10 -18V18',
  'M20 -9C4 -21 -24 -14 -19 -1A8 8 0 1 0 -19 -6M-20 9C-4 21 24 14 19 1A8 8 0 1 0 19 6',
  'M-8 3A8 8 0 1 0 -8 4C-8 -4 -21 -19 -4 -22C19 -25 10 -3 6 10Q4 26 20 17',
  'M-22 -16Q-17 -20 -17 -11V12V-10Q-6 -26 -6 -10V12V-10Q5 -26 5 -10V7Q5 18 20 21M5 0C20 -25 28 13 -1 21',
  'M-22 15H22M-22 4H-8A13 13 0 1 1 8 4H22',
  'M-23 -16Q-18 -20 -18 -11V11V-10Q-6 -26 -6 -10V11V-10Q6 -26 6 -10V7Q6 17 22 12M17 7L23 12L19 19',
  'M-19 19L18 -18M-17 -5L5 17M1 -18H18V-1'
];
function wheel(){
  const circle = (r,fill,stroke='none',w=1) =>
    '<circle r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const around = (n,fn) => Array.from({length:n},(_,i)=>
    '<g transform="rotate('+(360*i/n)+')">'+fn(i)+'</g>').join('');
  const star = '<path fill="#fff36b" stroke="#d4006e" stroke-width="1.5" d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"/>';
  const sector = ['#ff2fa0','#00c8ff','#ffe600','#7dff3c','#a64dff','#ff7a00'];
  $('ring').innerHTML = '<defs>'+
    '<linearGradient id="rim" x2=".6" y2="1">'+
      '<stop stop-color="#ff2fa0"/><stop offset=".25" stop-color="#fff36b"/>'+
      '<stop offset=".5" stop-color="#ff7a00"/><stop offset=".75" stop-color="#fffbd0"/><stop offset="1" stop-color="#d4006e"/>'+
    '</linearGradient>'+
    '<radialGradient id="lamp"><stop stop-color="#fff"/><stop offset=".35" stop-color="#fffbd0"/>'+
    '<stop offset=".6" stop-color="#ffd21f"/><stop offset="1" stop-color="#ff8a00"/></radialGradient>'+
    '<radialGradient id="lamp2"><stop stop-color="#fff"/><stop offset=".4" stop-color="#9ffcff"/>'+
    '<stop offset=".7" stop-color="#ff2fa0"/><stop offset="1" stop-color="#a0006a"/></radialGradient>'+
    '<radialGradient id="stone"><stop stop-color="#fff"/><stop offset=".45" stop-color="#dffcff"/>'+
    '<stop offset=".8" stop-color="#7fd8ff"/><stop offset="1" stop-color="#ffffff"/></radialGradient>'+
  '</defs>' + circle(298,'#fff200','#ff2fa0',5) + circle(290,'url(#rim)','#d4006e',3)
    + around(36,i=>'<g class="bulb'+(i%2?' off':'')+'"><circle cy="-281" r="12" fill="'+(i%2?'url(#lamp2)':'url(#lamp)')+'" stroke="#fff" stroke-width="2"/><circle cx="-3" cy="-285" r="3.5" fill="#fff"/></g>')
    + circle(266,'#ff2fa0','#fff36b',4)
    + around(48,()=>'<circle cy="-266" r="4.5" fill="url(#stone)" stroke="#ffffff" stroke-width="1"/>')
    + around(12,i=>'<path d="M-68.07 -254.04A263 263 0 0 1 68.07 -254.04 L46 -171H-46Z" fill="'+sector[i%6]+'" stroke="#fff" stroke-width="3"/>'+
      '<g transform="translate(0 -224)" stroke="'+(i%6===2||i%6===3?'#6a0040':'#fff')+'" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+
      '<path d="'+symbols[i]+'"/></g>'+
      '<g transform="translate(-44 -219)">'+star+'</g><g transform="translate(44 -219)">'+star+'</g>')
    + circle(190,'#fff200','#ff2fa0',4) + circle(182,'#d4006e')
    + around(60,()=>'<circle cy="-181" r="3" fill="#fff36b"/>')
    + circle(172,'#fff1b0','#ff2fa0',4);
}
wheel();

const quotes = [
  ['We’ll walk in fields of gold', 'Sting · Fields of Gold'],
  ['We are all made of stars', 'Moby · We Are All Made of Stars'],
  ['С каждым шагом мы друг к другу ближе', 'Сябры · Праздники']
];
const forecasts = [
  'Сатурн наконец подпишет твою заявку на отдых. Из короткой поездки на выходные вырастет традиция уезжать к морю всей компанией.',
  'Уран подкинет идею, которую ты сначала отправишь друзьям как шутку. К концу года у неё появятся название и первые поклонники.',
  'Нептун вернёт тебе одно детское увлечение. В этот раз рядом окажется человек, с которым особенно здорово валять дурака.',
  'Марс освободит тебе полосу для взлёта. Одно смелое «давайте я» принесёт новое дело и очень приятную цифру в договоре.',
  'Венера берёт под опеку твой дом. На кухне появится большой стол, а за ним всё чаще будут засиживаться до утра любимые люди.',
  'Меркурий сведёт тебя с родственной душой. Разговор начнётся с дурацкого мема и продолжится в самолёте на соседних креслах.',
  'Луна соберёт за одним столом тех, кого давно хотелось обнять. И в этот раз вы сразу купите билеты на следующую встречу.',
  'Солнце направит на тебя прожектор. Дело, которое ты до сих пор показываешь только друзьям, сорвёт первые овации.',
  'Меркурий найдёт в твоих заметках золотую идею. Кто-то спросит «а сколько это стоит?» — и тебе очень понравится ответ.',
  'Венера забронирует столик на двоих. После этого вечера у тебя появится любимое место и очень веская причина туда вернуться.',
  'Плутон откроет запасной выход из рутины. Спонтанное приглашение на один вечер подарит тебе целую компанию своих людей.',
  'Юпитер расширит географию твоих завтраков. В городе, о котором ты давно мечтаешь, тебя начнут узнавать в кофейне за углом.'
];
const months = 'Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' ');
const moreForecasts = [
  'Сатурн вернёт проценты за терпение. Там, где раньше просили «ещё чуть-чуть подождать», теперь спросят, когда тебе удобно начать.',
  'Уран изменит твою привычную орбиту. Случайная пересадка по пути домой обернётся знакомством, за которое ты полюбишь этот маршрут.',
  'Нептун исполнит желание, о котором ты даже не успеешь сказать вслух. Кто-то очень внимательный уже запомнил, на что ты смотришь в витринах.',
  'Марс добавит скорости твоим мечтам. От фразы «вот бы однажды» до фотографии на фоне того самого вида пройдёт всего неделя.',
  'Венера повысит доходность твоего хобби. Первые деньги за любимое дело ты потратишь на ужин с теми, кто с самого начала в тебя верил.',
  'Меркурий разбудит старый чат. В этот раз после слов «надо бы собраться» там появятся дата, адрес и билеты на всех.',
  'Луна поднимет волну хороших новостей. Одна из них придёт голосовым, которое ты сохранишь и будешь переслушивать с улыбкой.',
  'Солнце продлит твоё лето. Когда все начнут доставать пальто, ты будешь вытряхивать песок из кроссовок на берегу тёплого моря.',
  'Меркурий разгрузит твой календарь. Посреди недели появится свободное утро, и вскоре у него будет своё любимое кафе и постоянная компания.',
  'Венера сведёт тебя с человеком, у которого в наушниках играет та же песня. К концу года у вас будет целый общий плейлист.',
  'Плутон вернёт в оборот давнюю мечту. В нужный момент рядом окажется человек со словами «я знаю, как это устроить».',
  'Юпитер пришлёт приглашение в далёкий город. Обратно ты привезёшь новый рецепт, десяток смешных историй и ключи от дома друзей.'
];
function predict(name, date){
  const [d,m,y] = date.split('.').map(Number);
  const day = new Date(y,m-1,d);
  if(!/^\d{2}\.\d{2}\.\d{4}$/.test(date) || y<1900 || day>new Date() ||
      day.getDate()!==d || day.getMonth()!==m-1) return null;
  const edge = [20,19,21,20,21,21,23,23,23,23,22,22];
  const sign = (m-1 + Number(d>=edge[m-1]))%12;
  let seed = 2027;
  for(const ch of name.toLowerCase()+date) seed = (Math.imul(seed,31)+ch.codePointAt(0))>>>0;
  const chance = (90+seed%99/10).toFixed(1).replace('.',',');
  const forecast = (Math.floor(seed/10692)%2 ? forecasts : moreForecasts)[sign];
  return {name,sign,forecast,quote:quotes[Math.floor(Math.random()*quotes.length)],
    stats:[[chance+'%','Шанс на чудо'],[months[Math.floor(seed/99)%12],'Пик везения'],
    [(91+Math.floor(seed/1188)%9)+'-й','Перцентиль удачи']]};
}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function grad(c,y0,y1,stops){const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;}
// WordArt text: 3D extrusion + outline + gradient fill
function wordart(c,text,x,y,font,fill,stroke,depth,rot=0,extra=['#a0006a','#5a0036'],scaleX=1){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(scaleX,1);c.font=font;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';
  for(let i=depth;i>0;i--){c.fillStyle=i>depth/2?extra[1]:extra[0];c.fillText(text,i,i);}
  c.lineWidth=Math.max(6,depth*1.4);c.strokeStyle=stroke;c.strokeText(text,0,0);
  c.fillStyle=fill;c.fillText(text,0,0);
  c.restore();
}
function sparkle(c,x,y,s,col){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?s*.25:s;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.restore();}
const gold=['#fffbd0','#fff200','#ffae00','#fff36b'];
const cyan=['#ffffff','#7dffff','#00c8ff','#d8ffff'];
const pink=['#ffffff','#ff9be0','#ff2fa0','#ffd6f2'];
const white=['#ffffff','#fff8d6','#ffffff','#fff5a8'];
const lime=['#ffffff','#eaff70','#9dff35','#f5ffbb'];
const rainbow=['#fff200','#ff8a00','#ff4fc3','#7dffff','#9dff35'];

const cardVariants=[
 {src:'tacky-card.jpg',shift:25,bottom:425,
  words:['С','НАСТУПАЮЩИМ','НОВЫМ','ГОДОМ!'],
  weight:400,font:'Russo, Arial',fills:[pink,gold,cyan],stroke:'#d4006e',extra:['#a0006a','#5a0036'],
  frame:['#ffd21f','#ff2fa0','#ffffff'],year:['2027',pink,'#ffffff'],
  banner:'ГОД КРАСНОЙ ОГНЕННОЙ КОЗЫ',bar:['#ff5cc0','#d4006e','#fff200'],
  panel:'#fff36bf2',panelBorder:'#ff2fa0',dash:'#00a82d',title:'Твой прогноз на 2027 ★',titleColor:'#d4006e',
  text:'#3b1a6e',stat:'#c0007a',quoteColor:'#1f6b00',columns:false,footer:'#ffffff',
  badges:[['УРА!!!'],['Счастья,','здоровья!']]},
 {src:'card-red.jpg',shift:100,bottom:425,
  words:['С','НАСТУПАЮЩИМ','НОВЫМ','ГОДОМ!'],
  weight:400,font:'Lobster, cursive',fills:[gold,white,gold],stroke:'#a00012',extra:['#650015','#350008'],
  frame:['#ffdd55','#fff0a0','#a80016'],year:['2027',gold,'#8b0018'],
  banner:'ПОЛНОЧЬ! ВСЕ ЖЕЛАНИЯ СБУДУТСЯ!',bar:['#e60023','#8a0018','#ffd21f'],
  panel:'#fff3c9f5',panelBorder:'#ffd21f',dash:'#c40020',title:'Пусть будет только лучшее! ★',titleColor:'#b00020',
  text:'#650015',stat:'#a00020',quoteColor:'#8a4b00',columns:true,footer:'#fff3c9',
  badges:[['Счастья,','здоровья!'],['ЛЮБВИ!']]},
 {src:'card-ice.jpg',shift:120,bottom:425,
  words:['С','НОВЫМ','2027','ГОДОМ!'],
  weight:900,font:'Mont, Arial',fills:[cyan,white,cyan],stroke:'#003cba',extra:['#002d88','#001650'],
  frame:['#ffffff','#00c8ff','#ffffff'],year:['2027',white,'#0066dd'],
  banner:'МОРЕ СНЕГА И ГОРЫ ПОДАРКОВ!',bar:['#009dff','#003fba','#ffffff'],
  panel:'#e9fbfff5',panelBorder:'#00bfff',dash:'#0066dd',title:'Снежные предсказания на 2027 ❄',titleColor:'#004cc4',
  text:'#102c70',stat:'#004cc4',quoteColor:'#b00068',columns:true,footer:'#102c70',
  badges:[['ЧУДЕС!'],['Счастья!','Куча!']]},
 {src:'card-green.jpg',shift:65,bottom:425,
  words:['С','НАСТУПАЮЩИМ','НОВЫМ','ГОДОМ!'],
  weight:400,font:'Russo, Arial',fills:[white,gold,white],stroke:'#c40020',extra:['#8b0018','#063b16'],
  frame:['#ffda40','#f00030','#fff36b'],year:['2027',gold,'#b00020'],
  banner:'ПОД ЁЛКОЙ УЖЕ ЖДЁТ УДАЧА!',bar:['#e60032','#a80020','#fff36b'],
  panel:'#f3ffc9f5',panelBorder:'#fff200',dash:'#d00030',title:'Твой прогноз на 2027 ★',titleColor:'#c00028',
  text:'#06451d',stat:'#b00028',quoteColor:'#075e25',columns:false,footer:'#ffffff',
  badges:[['ДЕНЕГ!','МНОГО!'],['Счастья,','здоровья!']]},
 {src:'card-rainbow.jpg',shift:100,bottom:425,
  words:['С','НАСТУПАЮЩИМ','НОВЫМ','ГОДОМ!'],
  weight:900,font:'Mont, Arial',fills:[rainbow,gold,cyan],stroke:'#7200b8',extra:['#ff2fa0','#3c006e'],
  frame:['#fff200','#00ffcc','#ff2fa0'],year:['2027',rainbow,'#ffffff'],
  banner:'ГОД БОЛЬШИХ ФЕЙЕРВЕРКОВ!',bar:['#b000ff','#ff008f','#00ffcc'],
  panel:'#fff0fbF5',panelBorder:'#fff200',dash:'#a000ff',title:'Любовь, блёстки и прогноз ★',titleColor:'#b000b8',
  text:'#480080',stat:'#b00080',quoteColor:'#005e80',columns:true,footer:'#ffffff',
  badges:[['ЛУЧШЕЙ','ПОДРУГЕ','/ ДРУГУ!'],['УРА!!!']]}
];

const cardImages=new Map();
function loadCardImage(src){
 if(!cardImages.has(src)){
   const img=new Image();
   img.src=src;
   cardImages.set(src,img.decode().then(()=>img).catch(err=>{cardImages.delete(src);throw err;}));
 }
 return cardImages.get(src);
}
function pickCard(){
 const forced=new URLSearchParams(location.search).get('card');
 if(forced && /^[1-5]$/.test(forced)) return Number(forced)-1;
 return Math.floor(Math.random()*cardVariants.length);
}
function colorStops(colors){return colors.map((col,i)=>[i/(colors.length-1),col]);}
function cardBackground(c,img,shift){
 const sc=Math.max(1080/img.width,1350/img.height),w=img.width*sc,h=img.height*sc;
 const x=(1080-w)/2,y=(1350-h)/2+shift;
 if(y>0){
   c.save();c.translate(0,y+1);c.scale(1,-1);c.drawImage(img,x,0,w,h);c.restore();
 }
 c.drawImage(img,x,y,w,h);
}
function splitLines(words,n){
 if(n===1)return [[words.join(' ')]];
 const result=[];
 for(let i=1;i<=words.length-n+1;i++){
   for(const rest of splitLines(words.slice(i),n-1))result.push([words.slice(0,i).join(' '),...rest]);
 }
 return result;
}
function headlineLayout(c,name,v){
 const nameWords=(name.toLocaleUpperCase('ru-RU')+',').split(' ');
 const candidates=[];
 for(let a=1;a<=Math.min(2,nameWords.length);a++){
   for(let b=1;b<=Math.min(2,v.words.length);b++){
     if(a+b>3)continue;
     for(const n of splitLines(nameWords,a))for(const g of splitLines(v.words,b))
       candidates.push({lines:[...n,...g],a});
   }
 }
 // A short name can also share its first line with the greeting.
 const all=[...nameWords,...v.words];
 for(const joined of splitLines(all,2)){
   if(joined[0].startsWith(nameWords.join(' ')+' '))candidates.push({lines:joined,a:1,shared:true});
 }
 const top=123, bottom=v.bottom, rot=1.5*Math.PI/180;
 let best=null;
 for(const candidate of candidates){
   const n=candidate.lines.length;
   const font=size=>v.weight+' '+size+'px '+v.font;
   const sizes=candidate.lines.map((line,i)=>{
     c.font=font(100);
     const m=c.measureText(line);
     const width=Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
     const max=n===2?112:(i<candidate.a?104:92);
     return Math.min(max,100*910/Math.max(1,width));
   });
   // Give long names more height with a modest, controlled condensation.
   const scales=sizes.map(()=>1);
   if(!candidate.shared){
     for(let i=0;i<candidate.a;i++){
       if(sizes[i]<72){
         const boosted=Math.min(76,sizes[i]/.78);
         scales[i]=sizes[i]/boosted;
         sizes[i]=boosted;
       }
     }
   }
   let metrics,total;
   const gap=n===2?30:22;
   for(;;){
     metrics=candidate.lines.map((line,i)=>{
       c.font=font(sizes[i]);
       const m=c.measureText(line);
       const width=Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
       return {ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,tilt:width*scales[i]*.5*Math.sin(rot)};
     });
     total=metrics.reduce((sum,m)=>sum+m.ascent+m.descent+2*m.tilt,0)+gap*(n-1);
     if(total<=bottom-top)break;
     const factor=Math.min(.98,(bottom-top-10)/total);
     for(let i=0;i<sizes.length;i++){
       // Preserve a long name's size by reducing the greeting first.
       if(i<candidate.a && scales[i]<1 && sizes[i]<=Math.max(...sizes.slice(candidate.a)))continue;
       sizes[i]*=factor;
     }
   }
   const avg=sizes.reduce((a,b)=>a+b,0)/n;
   const nameSize=Math.min(...sizes.slice(0,candidate.a));
   let score=avg*.25+nameSize*.25+Math.min(...sizes)*.5;
   if(candidate.a===1)score+=12;
   if(candidate.shared)score-=30;
   if(nameWords.length===1 && candidate.a>1)score-=100;
   // Prefer natural greeting breaks over awkward short fragments.
   candidate.lines.slice(candidate.a).forEach(line=>{
     if(['С','С НОВЫМ','НОВЫМ','ГОДОМ!','2027','С НАСТУПАЮЩИМ НОВЫМ'].includes(line))score-=12;
   });
   if(!best||score>best.score)best={...candidate,sizes,scales,metrics,total,gap,score};
 }
 return best;
}
function drawHeadline(c,name,v){
 const h=headlineLayout(c,name,v);
 const top=123,bottom=v.bottom;
 let y=top+(bottom-top-h.total)/2;
 h.lines.forEach((line,i)=>{
   const m=h.metrics[i];
   const baseline=y+m.tilt+m.ascent;
   const fill=grad(c,-m.ascent,m.descent+2,colorStops(v.fills[i%v.fills.length]));
   const rotation=(i%2?1:-1)*1.5*Math.PI/180;
   wordart(c,line,534,baseline,v.weight+' '+h.sizes[i].toFixed(2)+'px '+v.font,fill,
     i===0?v.stroke:(v===cardVariants[0]?(i===1?'#d4006e':'#ff2fa0'):v.stroke),9,rotation,v.extra,h.scales[i]);
   y+=m.ascent+m.descent+2*m.tilt+h.gap;
 });
 return h.lines.join(' ');
}
function cardBadge(c,x,y,w,lines,fill,border,color,rot=0,burst=false){
 c.save();c.translate(x,y);c.rotate(rot*Math.PI/180);
 const h=lines.length===1?84:lines.length===2?116:142;
 c.beginPath();
 if(burst){
   for(let k=0;k<32;k++){const a=k*Math.PI/16,r=k%2?.86:1.04;c.lineTo(Math.cos(a)*w*.55*r,Math.sin(a)*h*.62*r);}
   c.closePath();
 }else rr(c,-w/2,-h/2,w,h,24);
 c.shadowColor='#0008';c.shadowBlur=10;c.shadowOffsetX=5;c.shadowOffsetY=7;
 c.fillStyle=fill;c.fill();c.shadowColor='transparent';
 c.lineWidth=6;c.strokeStyle=border;c.stroke();
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
 const lh=lines.length===1?40:lines.length===2?39:32;
 lines.forEach((line,i)=>{
   let size=lines.length===1?40:36;
   c.font='400 '+size+'px Russo, Arial';
   while(c.measureText(line).width>w-34 && size>16){size--;c.font='400 '+size+'px Russo, Arial';}
   c.fillText(line,0,(i-(lines.length-1)/2)*lh+2,w-30);
 });
 c.restore();
}
function cardHeart(c,x,y,s,fill,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 c.beginPath();c.moveTo(0,28);c.bezierCurveTo(-65,-12,-25,-55,0,-22);c.bezierCurveTo(25,-55,65,-12,0,28);
 c.fillStyle=fill;c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.stroke();c.restore();
}
function cardSnowflake(c,x,y,s,color){
 c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=5;c.lineCap='round';
 for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-s);
   c.moveTo(0,-s*.55);c.lineTo(-s*.25,-s*.8);c.moveTo(0,-s*.55);c.lineTo(s*.25,-s*.8);c.stroke();}
 c.restore();
}

async function render({name,sign,forecast,quote,stats}){
 const index=pickCard(),v=cardVariants[index];
 const [art]=await Promise.all([loadCardImage(v.src),
   ...['400 60px Russo','400 60px Lobster','400 60px Mono','600 28px Mont','700 34px Mont','800 26px Mont','900 60px Mont']
     .map(f=>document.fonts.load(f,'ЖЕНЯ, С НАСТУПАЮЩИМ НОВЫМ ГОДОМ! 2027'))]);
 await document.fonts.ready;
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1350;
 const c=canvas.getContext('2d');
 cardBackground(c,art,v.shift);

 c.lineWidth=22;c.strokeStyle=index===2?grad(c,0,1350,[[0,'#fff'],[.5,'#78e8ff'],[1,'#fff']]):
   index===4?grad(c,0,1350,colorStops(rainbow)):
   grad(c,0,1350,[[0,'#fffbd0'],[.3,'#ffd21f'],[.6,'#ff8a00'],[1,'#fff36b']]);
 c.strokeRect(14,14,1052,1322);
 c.lineWidth=8;c.strokeStyle=v.frame[1];c.strokeRect(34,34,1012,1282);
 c.lineWidth=4;c.strokeStyle=v.frame[2];c.setLineDash([10,14]);c.strokeRect(48,48,984,1254);c.setLineDash([]);

 c.textAlign='center';
 const headlineLayer=document.createElement('canvas');
 headlineLayer.width=1080;headlineLayer.height=1350;
 const hc=headlineLayer.getContext('2d');
 const headline=drawHeadline(hc,name,v);
 hc.save();hc.globalCompositeOperation='source-atop';
 let glitterSeed=91+index;
 const rnd=()=>((glitterSeed=(Math.imul(glitterSeed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<1800;i++){
   hc.fillStyle=rnd()>.45?'rgba(255,255,255,.65)':'rgba(255,240,150,.45)';
   const size=1+rnd()*2.8;
   hc.fillRect(rnd()*1080,115+rnd()*345,size,size);
 }
 hc.restore();
 c.drawImage(headlineLayer,0,0);

 // Small sparkles around the headline area.
 sparkle(c,85,125,20,v.frame[2]);sparkle(c,995,125,20,'#fff');
 const zodiac=signs[sign].toUpperCase();
 const year=(x,y,size=112,rot=-3)=>{
   wordart(c,'2027',x,y,'400 '+size+'px Lobster, cursive',
     grad(c,-size*.75,size*.1,colorStops(v.year[1])),v.year[2],9,rot*Math.PI/180,v.extra);
 };
 if(index===0){
   year(180,565,104,-8);
   cardBadge(c,875,810,245,[zodiac],'#00c8ff','#fff200','#ffffff',7);
   cardBadge(c,190,755,210,v.badges[0],'#fff200','#ff2fa0','#ff0066',-14,true);
 }else if(index===1){
   cardBadge(c,210,550,255,[zodiac],'#fff0a3','#fff','#9b0018',-7);
   year(525,560,104,-3);
   cardBadge(c,260,790,310,v.badges[0],'#e00030','#ffe36b','#fff6b0',-6);
   cardHeart(c,990,480,.85,'#ffcc22',.35);
   cardHeart(c,85,480,.8,'#fff36b',-.3);
 }else if(index===2){
   year(790,550,142,5);
   cardBadge(c,800,825,340,['Счастья, здоровья!'],'#ff3b55','#ffffff','#ffffff',-5);
   cardBadge(c,410,840,235,[zodiac],'#fff36b','#ffffff','#003cba',-5);
   cardSnowflake(c,535,485,38,'#ffffff');
   [[95,760,28],[990,660,34],[535,825,30],[1000,450,20]].forEach(([x,y,s])=>cardSnowflake(c,x,y,s,'#ffffffdd'));
 }else if(index===3){
   // Multicoloured garland along the upper inside edge.
   c.save();c.beginPath();c.moveTo(55,60);c.quadraticCurveTo(220,125,350,65);
   c.moveTo(730,65);c.quadraticCurveTo(870,125,1025,60);c.strokeStyle='#fff36b';c.lineWidth=4;c.stroke();
   ['#ff2f55','#fff200','#00d5ff','#ff4fdd','#ffffff'].forEach((col,i)=>{
     for(const side of [0,1]){
       const t=(i+ .5)/5,x=side?730+t*295:55+t*295;
       const y=62+Math.sin(t*Math.PI)*27;
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,10,17,0,0,Math.PI*2);c.fill();
     }
   });c.restore();
   cardBadge(c,550,485,235,['УДАЧИ!'],'#fff200','#fff','#c00028',-3);
   year(205,530,96,-5);
   cardBadge(c,680,835,350,['Счастья, здоровья!'],'#fff36b','#e00030','#a80020',3);
   cardBadge(c,885,490,225,[zodiac],'#ff355b','#fff36b','#ffffff',9);
 }else{
   // Rainbow ribbon and floating hearts.
   const cols=['#ff334f','#ff9d00','#fff200','#65e83b','#00ccff'];
   c.save();
   cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(20,20+i*5,1040,5);c.fillRect(20,1305+i*5,1040,5);});
   c.restore();
   year(535,825,100,-3);
   cardBadge(c,215,805,290,['ЛУЧШЕЙ ПОДРУГЕ','И ДРУГУ!'],'#fff200','#ffffff','#a000b8',-7);
   cardBadge(c,855,815,255,[zodiac],'#00e5ff','#fff200','#480080',8);
   cardHeart(c,100,480,.9,'#ff4fae',-.3);
   cardHeart(c,980,480,.9,'#fff200',.3);
 }

 // Lower forecast panel.
 rr(c,90,884,900,74,index===2?37:index===4?25:10);
 c.fillStyle=index===4?(()=>{const g=c.createLinearGradient(90,0,990,0);['#d00080','#8a00d0','#0055cc','#d00080'].forEach((col,i)=>g.addColorStop(i/3,col));return g;})():
   grad(c,884,958,[[0,v.bar[0]],[1,v.bar[1]]]);
 c.fill();c.lineWidth=6;c.strokeStyle=v.bar[2];c.stroke();
 let bs=44;c.font='400 '+bs+'px Russo, Arial';
 while(c.measureText(v.banner).width>840 && bs>24){bs--;c.font='400 '+bs+'px Russo, Arial';}
 wordart(c,v.banner,540,937,'400 '+bs+'px Russo, Arial',index===2?'#ffffff':'#fff200',v.extra[1],5);

 rr(c,70,972,940,318,index===2?36:18);
 c.fillStyle=v.panel;c.fill();c.lineWidth=7;c.strokeStyle=v.panelBorder;c.stroke();
 c.setLineDash([4,10]);c.lineWidth=4;c.strokeStyle=v.dash;rr(c,82,984,916,294,12);c.stroke();c.setLineDash([]);

 c.textAlign='center';
 let gs=54;c.font='400 '+gs+'px Lobster, cursive';
 while(c.measureText(v.title).width>860&&gs>30){gs-=2;c.font='400 '+gs+'px Lobster, cursive';}
 c.lineWidth=8;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(v.title,540,1032);
 c.fillStyle=v.titleColor;c.fillText(v.title,540,1032);

 let rows;
 for(let size=34;size>=24;size-=2){
   c.font='700 '+size+'px Mont, Arial';
   rows=[''];
   for(const word of forecast.split(' ')){
     const next=(rows.at(-1)+' '+word).trim();
     if(c.measureText(next).width>870)rows.push(word);
     else rows[rows.length-1]=next;
   }
   if(rows.length<= (v.columns?3:4))break;
 }
 // Four-line forecasts remain readable; reduce to three lines for column layouts if needed.
 if(v.columns && rows.length>3){
   for(let size=24;size>=18;size--){
     c.font='700 '+size+'px Mont, Arial';rows=[''];
     for(const word of forecast.split(' ')){
       const next=(rows.at(-1)+' '+word).trim();
       if(c.measureText(next).width>870)rows.push(word);else rows[rows.length-1]=next;
     }
     if(rows.length<=3)break;
   }
 }
 const lh=Math.round(parseInt(c.font.match(/\d+/)[0])*1.18);
 c.fillStyle=v.text;
 rows.forEach((t,i)=>c.fillText(t,540,(v.columns?1105:1128)+(i-(rows.length-1)/2)*lh,890));

 if(v.columns){
   stats.forEach(([value,key],i)=>{
     const x=105+i*295;
     rr(c,x,1162,280,76,16);
     c.fillStyle=index===4?['#ffe36b','#b9fff0','#ffc4ed'][i]:'#ffffffb8';c.fill();
     c.lineWidth=3;c.strokeStyle=v.dash;c.stroke();
     c.fillStyle=v.text;c.font='700 20px Mont, Arial';c.fillText(key,x+140,1190,260);
     c.fillStyle=v.stat;c.font='400 31px Russo, Arial';c.fillText(value,x+140,1227,260);
   });
 }else{
   c.font='800 26px Mont, Arial';
   const st=stats.map(([value,key])=>key+': '+value).join('   ★   ');
   c.fillStyle=v.stat;c.fillText(st,540,1234,890);
 }
 c.font='700 23px Mont, Arial';c.fillStyle=v.quoteColor;
 c.fillText('«'+quote[0]+'» — '+quote[1],540,1268,890);
 c.font='700 20px Mont, Arial';c.fillStyle=v.footer;
 c.fillStyle=v.footer;
 rr(c,275,1298,530,31,15);c.fillStyle=index===2?'#e9fbfff2':'#3c006ed9';c.fill();
 c.fillStyle=index===2?v.footer:'#ffffff';
 c.fillText('Шуточный прогноз  •  mzchk.com/2027',540,1321,510);
 $('postcard').dataset.card=String(index+1);
 $('postcard').alt=[headline,2027,zodiac,forecast,...stats.map(([a,b])=>b+' '+a),...quote,'Шуточный прогноз'].join('. ');
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.86));
 if(!blob)throw Error('JPEG');
 return new File([blob],'2027.jpg',{type:'image/jpeg'});
}


// Ссылка на Telegram-бота с датой рождения и именем в start-параметре.
// Формат совпадает с payload.py бота: заголовок 24 бита (режим, год-1900, месяц, день, длина имени),
// затем имя по 6 бит на символ из алфавита ниже, затем base64url без «=». Не длиннее 64 символов.
const BOT_USERNAME='mzchk2027_bot';
const TG_ALPHABET="абвгдеёжзийклмнопрстуфхцчшщъыьэюя -'._abcdefghijklmnopqrstuvwxyz";
function tgPayload(date,name){
  const [d,m,y]=date.split('.').map(Number);
  const bits=[];
  const put=(v,w)=>{for(let k=w-1;k>=0;k--)bits.push((v>>k)&1);};
  const clean=String(name||'').replace(/[’‘`]/g,"'").replace(/[—–]/g,'-').trim().replace(/\s+/g,' ');
  const lower=clean.toLowerCase();
  const chars=[...lower];
  const packed=chars.length>0 && chars.length<=63 && chars.every(ch=>TG_ALPHABET.includes(ch));
  const utf8=packed?null:new TextEncoder().encode(clean);
  let mode=0, body=null;
  if(packed){mode=0;}
  else if(clean && utf8.length<=63){mode=1;}
  const n=mode===0&&packed?chars.length:(mode===1?utf8.length:0);
  put(mode,1);put(y-1900,8);put(m,4);put(d,5);put(packed||mode===1?n:0,6);
  if(packed){for(const ch of chars)put(TG_ALPHABET.indexOf(ch),6);}
  while(bits.length%8)bits.push(0);
  const bytes=[];
  for(let i=0;i<bits.length;i+=8){let v=0;for(let k=0;k<8;k++)v=(v<<1)|bits[i+k];bytes.push(v);}
  if(mode===1)bytes.push(...utf8);
  let bin='';for(const b of bytes)bin+=String.fromCharCode(b);
  let out=btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(out.length>64){
    // имя не помещается: передаём только дату, бот спросит имя в чате
    return tgPayload(date,'');
  }
  return out;
}
function tgBotLink(date,name){
  return 'https://t.me/'+BOT_USERNAME+'?start='+tgPayload(date,name);
}

const form=document.querySelector('form');
const dateField=$('date');
dateField.addEventListener('input',()=>{
  const pos=dateField.selectionStart;
  const before=dateField.value.slice(0,pos).replace(/\D/g,'').length;
  const digits=dateField.value.replace(/\D/g,'').slice(0,8);
  dateField.value=[digits.slice(0,2),digits.slice(2,4),digits.slice(4)].filter(Boolean).join('.');
  const caret=before+Number(before>2)+Number(before>4);
  dateField.setSelectionRange(caret,caret);
});
form.oninput=e=>e.target.setCustomValidity('');
let file;
form.onsubmit=async e=>{
  e.preventDefault();
  if($('spin').disabled) return;
  const name=$('name').value.trim().replace(/\s+/g,' ');
  const prediction=predict(name,dateField.value);
  if(!name || !prediction){
    const input=name?dateField:$('name');
    input.setCustomValidity(name?'Введи реальную дату рождения в формате ДД.ММ.ГГГГ с 1900 года':'Как тебя зовут?');
    input.reportValidity();
    return;
  }
  document.activeElement.blur();
  $('error').textContent='';
  $('spin').disabled=true;
  $('name').readOnly=dateField.readOnly=true;
  $('spin').textContent='Сверяем звёзды…';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('ring').scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'});
  $('ring').style.transform='rotate('+(1800-prediction.sign*30)+'deg)';
  document.body.classList.add('spinning');
  try{
    [file]=await Promise.all([render(prediction),new Promise(done=>setTimeout(done,reduced?100:3650))]);
    $('download').href=$('postcard').src=URL.createObjectURL(file);
    $('tgbot').href=tgBotLink(dateField.value,name);
    document.body.classList.remove('spinning');
    $('start').hidden=true;
    $('result').hidden=false;
    $('result').classList.remove('show');
    void $('result').offsetWidth;
    $('result').classList.add('show');
    if(!reduced) celebrate();
    $('share').focus({preventScroll:true});
    window.scrollTo(0,0);
  }catch(err){
    document.body.classList.remove('spinning');
    console.error(err);
    $('error').textContent='Не удалось собрать открытку. Обнови страницу и попробуй ещё раз.';
  }finally{
    $('name').readOnly=dateField.readOnly=$('spin').disabled=false;
    $('spin').textContent='Крутить колесо';
  }
};
$('share').onclick=async()=>{
  const data={files:[file]};
  try{
    if(navigator.canShare?.(data)){
      await navigator.share(data);
      return;
    }
  }catch(e){if(e.name==='AbortError')return}
  $('download').click();
  $('hint').textContent='Здесь можно отправить открытку вручную. Прикрепи скачанный JPEG к сообщению.';
};
$('again').onclick=()=>{
  URL.revokeObjectURL($('postcard').src);
  $('postcard').removeAttribute('src');
  $('download').removeAttribute('href');
  $('postcard').alt=$('hint').textContent='';
  file=null;
  form.reset();
  $('result').hidden=true;
  $('result').classList.remove('show');
  $('ring').style.transform='none';
  $('start').hidden=false;
  window.scrollTo(0,0);
};

// Lightweight fireworks + confetti on reveal (one canvas, ~4 s, then stops).
function celebrate(){
  const cv=$('fx'),c=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);
  const W=cv.width=innerWidth*dpr,H=cv.height=innerHeight*dpr;
  const P=[],cols=['#fff200','#ff2fa0','#00e5ff','#7dff3c','#ffffff','#ff7a00'];
  const burst=(x,y,n)=>{for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(2+Math.random()*6)*dpr;
    P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:50+Math.random()*30,c:cols[i%cols.length],r:(3+Math.random()*4)*dpr,g:.06*dpr,shape:0});}};
  for(let i=0;i<90;i++)P.push({x:Math.random()*W,y:-Math.random()*H*.5,vx:(Math.random()-.5)*2*dpr,vy:(2+Math.random()*3)*dpr,
    l:200,c:cols[i%cols.length],r:(5+Math.random()*6)*dpr,g:.01*dpr,shape:1,rot:Math.random()*6});
  burst(W*.25,H*.3,50);burst(W*.75,H*.25,50);
  setTimeout(()=>burst(W*.5,H*.2,60),450);setTimeout(()=>burst(W*.2,H*.55,40),900);setTimeout(()=>burst(W*.8,H*.5,40),1200);
  const t0=performance.now();
  (function tick(t){
    c.clearRect(0,0,W,H);
    for(const p of P){if(p.l<=0)continue;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g*3;p.l--;
      c.globalAlpha=Math.min(1,p.l/30);c.fillStyle=p.c;
      if(p.shape){p.rot+=.1;c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillRect(-p.r/2,-p.r,p.r,p.r*1.8);c.restore();}
      else{c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}}
    c.globalAlpha=1;
    if(t-t0<4200 && P.some(p=>p.l>0)) requestAnimationFrame(tick); else c.clearRect(0,0,W,H);
  })(t0);
}
