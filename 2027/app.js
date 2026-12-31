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
    `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const around = (n,fn) => Array.from({length:n},(_,i)=>
    `<g transform="rotate(${360*i/n})">${fn(i)}</g>`).join('');
  const star = '<path fill="#ffdf8f" d="M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8"/>';
  $('ring').innerHTML = `<defs>
    <linearGradient id="rim" x2=".6" y2="1">
      <stop stop-color="#a35c19"/><stop offset=".22" stop-color="#fff1a4"/>
      <stop offset=".4" stop-color="#cd8222"/><stop offset=".7" stop-color="#fff4ac"/><stop offset="1" stop-color="#b96b15"/>
    </linearGradient>
    <radialGradient id="lamp"><stop stop-color="white"/><stop offset=".32" stop-color="#fff6a7"/>
    <stop offset=".43" stop-color="#ffba44"/><stop offset="1" stop-color="#fb9118" stop-opacity="0"/></radialGradient>
    <linearGradient id="red" x2="0" y2="1"><stop stop-color="#780e20"/><stop offset=".5" stop-color="#cc2431"/><stop offset="1" stop-color="#740b1b"/></linearGradient>
    <linearGradient id="blue" x2="0" y2="1"><stop stop-color="#091839"/><stop offset=".5" stop-color="#164276"/><stop offset="1" stop-color="#071539"/></linearGradient>
  </defs>` + circle(296,'url(#rim)','#ffeb99',2) + circle(287,'#57270b','#844414',3)
    + around(60,()=>'<circle cy="-277" r="13" fill="url(#lamp)"/>')
    + circle(267,'#edb658','#ffe296',3)
    + around(12,i=>`<path d="M-68.07 -254.04A263 263 0 0 1 68.07 -254.04 L46 -171H-46Z" fill="url(#${i%2?'red':'blue'})" stroke="#ffd575" stroke-width="2"/>
      <g transform="translate(0 -224)" stroke="#ffdfa0" fill="none" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round">
      <path d="${symbols[i]}"/></g>
      <g transform="translate(-43 -219)">${star}</g><g transform="translate(43 -219)">${star}</g>`)
    + circle(190,'url(#rim)','#ffe7a1',2) + circle(184,'#622d0e')
    + around(100,()=>'<circle cy="-181" r="2.2" fill="#ffe498"/>')
    + circle(176,'#fff1b0','url(#rim)',4);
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
const sky = new Image();
sky.src = 'night.jpg';
async function render({name,sign,forecast,quote,stats}){
  await Promise.all([sky.decode(),$('cat').decode(),document.fonts.ready]);
  const canvas = document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1350;
  const c=canvas.getContext('2d');
  const cream='#fff5db', gold='#ffda87';
  c.drawImage(sky,0,0,1080,720);
  c.drawImage(sky,0,630,1080,720);
  // Hide the inner corners of both prints behind the prediction.
  const veil=c.createLinearGradient(0,330,0,1130);
  [0,.25,.7,1].forEach((v,i)=>veil.addColorStop(v,[0,3].includes(i)?'#03132a00':'#03132a'));
  c.fillStyle=veil;
  c.fillRect(0,330,1080,800);
  c.strokeStyle=gold;
  for(const [p,w] of [[20,4],[31,1]]){
    c.lineWidth=w;
    c.strokeRect(p,p,1080-p*2,1350-p*2);
  }
  c.textAlign='center';
  function line(text,y,font,color=cream,width=910,x=540){
    c.font=font;
    c.fillStyle=color;
    c.fillText(text,x,y,width);
  }
  line('✦   2 0 2 7   ✦',107,'bold 54px Fest, serif',gold);
  c.save();
  c.beginPath();
  c.arc(540,347,204,0,2*Math.PI);
  c.strokeStyle=gold;
  c.lineWidth=13;
  c.stroke();
  c.clip();
  c.drawImage($('cat'),336,143,408,408);
  c.restore();
  line(signs[sign].toUpperCase().split('').join(' '),610,'bold 32px Arial',gold);
  const greeting='С Новым годом, '+name+'!';
  c.font='italic bold 74px Fest, serif';
  if(c.measureText(greeting).width>1110){
    line('С Новым годом,',673,'italic bold 57px Fest, serif');
    line(name+'!',731,'italic bold 57px Fest, serif',gold);
  } else line(greeting,708,c.font);

  let rows;
  for(let size=44;size>=32;size--){
    c.font=size+'px Arial';
    rows=[''];
    for(const word of forecast.split(' ')){
      const next=(rows.at(-1)+' '+word).trim();
      if(c.measureText(next).width>906) rows.push(word);
      else rows[rows.length-1]=next;
    }
    if(rows.length<=4) break;
  }
  rows.forEach((s,i)=>line(s,858+(i-(rows.length-1)/2)*51,c.font));
  for(const y of [989,1125]) c.fillRect(100,y,880,1);
  stats.forEach(([value,key],i)=>{
    const x=240+i*300;
    line(value,1056,'bold 52px Fest, serif',gold,275,x);
    line(key,1100,'30px Arial',cream,282,x);
  });
  line('«'+quote[0]+'»',1191,'italic bold 44px Fest, serif',cream,830);
  line(quote[1],1236,'30px Arial',gold,700);
  line('Шуточный прогноз  •  mzchk.com/2027',1290,'25px Arial',cream,560);
  $('postcard').alt=[greeting,2027,signs[sign],forecast,...stats.map(([a,b])=>b+' '+a),...quote,'Шуточный прогноз'].join('. ');
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84));
  if(!blob) throw Error('JPEG');
  return new File([blob],'2027.jpg',{type:'image/jpeg'});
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
  try{
    [file]=await Promise.all([render(prediction),new Promise(done=>setTimeout(done,reduced?100:3650))]);
    $('download').href=$('postcard').src=URL.createObjectURL(file);
    $('start').hidden=true;
    $('result').hidden=false;
    $('share').focus({preventScroll:true});
    window.scrollTo(0,0);
  }catch(err){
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
  $('ring').style.transform='none';
  $('start').hidden=false;
  window.scrollTo(0,0);
};
