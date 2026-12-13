/* ===================== CORE: Hebrew calendar · learning cycles ===================== */
const DAY=864e5;
const HFMT=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const hcache=new Map();
function hp(t){let v=hcache.get(t);if(v)return v;let d,m,y;for(const x of HFMT.formatToParts(new Date(t))){if(x.type==='day')d=+x.value;else if(x.type==='month')m=x.value;else if(x.type==='year')y=parseInt(x.value,10);}v={d,m,y};hcache.set(t,v);return v;}
const ep=(y,m,d)=>Date.UTC(y,m,d,12);
const wday=t=>new Date(t).getUTCDay();
const ymaps={};
function ymap(Y){ if(ymaps[Y])return ymaps[Y];
  let t=ep(Y-3761,7,20);for(let i=0;i<70;i++,t+=DAY){const h=hp(t);if(h.y===Y&&h.m==='Tishri'&&h.d===1)break;}
  const rh=t;const map=new Map();let n=0;
  for(let u=rh;;u+=DAY){const h=hp(u);if(h.y!==Y)break;map.set(h.m+'|'+h.d,u);n++;}
  return ymaps[Y]={rh,map,days:n,leap:((7*Y+1)%19)<7,get:(m,d)=>map.get(m+'|'+d)};}
const P=['בראשית','נח','לך לך','וירא','חיי שרה','תולדות','ויצא','וישלח','וישב','מקץ','ויגש','ויחי','שמות','וארא','בא','בשלח','יתרו','משפטים','תרומה','תצוה','כי תשא','ויקהל','פקודי','ויקרא','צו','שמיני','תזריע','מצורע','אחרי מות','קדושים','אמור','בהר','בחוקותי','במדבר','נשא','בהעלותך','שלח','קרח','חוקת','בלק','פינחס','מטות','מסעי','דברים','ואתחנן','עקב','ראה','שופטים','כי תצא','כי תבוא','נצבים','וילך','האזינו'];
const PB=P.slice(0,51); // בראשית..נצבים
function isYT(h){ if(h.m==='Tishri'&&(h.d<=2||h.d===10||(h.d>=15&&h.d<=23)))return true; if(h.m==='Nisan'&&h.d>=15&&h.d<=22)return true; if(h.m==='Sivan'&&(h.d===6||h.d===7))return true; return false;}
const yrc={};
function yearReadings(Y){ if(yrc[Y])return yrc[Y];
  const m=ymap(Y),n=ymap(Y+1);const out=new Map();
  let t=m.rh;while(wday(t)!==6)t+=DAY;
  const sepVay=[1,2].includes(wday(m.rh));
  const pre=[],L=[];let after=false;
  for(;t<n.rh;t+=7*DAY){const h=hp(t);
    if(!after){ if(h.m==='Tishri'&&h.d<=23){ if(!isYT(h))pre.push(t); continue;} after=true; }
    if(isYT(h))continue; L.push(t);}
  if(sepVay){out.set(pre[0],['וילך']);out.set(pre[1],['האזינו']);}else out.set(pre[0],['האזינו']);
  const comb=[4,6].includes(wday(n.rh));
  const k=Math.max(0,51-L.length);
  const shav=m.get('Sivan',6),av9=m.get('Av',9);
  const preOrd=['בהר','אחרי מות','תזריע','ויקהל'];
  const pair={'בהר':['בהר','בחוקותי'],'אחרי מות':['אחרי מות','קדושים'],'תזריע':['תזריע','מצורע'],'ויקהל':['ויקהל','פקודי'],'מטות':['מטות','מסעי'],'חוקת':['חוקת','בלק']};
  const postOrd=['מטות','חוקת'];
  function build(X,C){const set=new Set([...preOrd.slice(0,X),...postOrd.slice(0,C)]);const seq=[];for(let i=0;i<PB.length;){const nm=PB[i];if(set.has(nm)){seq.push(pair[nm]);i+=2;}else{seq.push([nm]);i++;}}
    if(comb)seq[seq.length-1]=['נצבים','וילך'];return seq;}
  let chosen=null;
  for(let X=0;X<=Math.min(4,k);X++){const C=k-X;if(C>2)continue;const seq=build(X,C);if(seq.length!==L.length)continue;
    const bi=seq.findIndex(s=>s.includes('במדבר'));const di=seq.findIndex(s=>s.includes('דברים'));
    let w=av9;while(wday(w)!==6)w-=DAY;
    if(L[bi]<shav&&L[di]===w){chosen=seq;break;}}
  if(!chosen){let X=Math.min(4,k);chosen=build(X,Math.min(2,k-X));}
  L.forEach((t,i)=>{if(chosen[i])out.set(t,chosen[i]);});
  return yrc[Y]={out,k,ok:!!chosen};}
function parshaOn(t){const h=hp(t);const r=yearReadings(h.y).out.get(t);if(r)return r;
  // Shabbos in Elul at year end belongs to same Hebrew year; Tishrei early belongs too
  return null;}

/* ---- numerals & names ---- */
function heb(n){const o=[[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']];let s='';while(n>0){if(n===15){s+='טו';break;}if(n===16){s+='טז';break;}for(const [v,c] of o){if(n>=v){s+=c;n-=v;break;}}}return s.length<=1?s+'׳':s.slice(0,-1)+'״'+s.slice(-1);}
const hebYear=y=>heb(y%1000);
const HM={'Tishri':'תשרי','Heshvan':'מרחשון','Kislev':'כסלו','Tevet':'טבת','Shevat':'שבט','Adar I':'אדר א׳','Adar II':'אדר ב׳','Adar':'אדר','Nisan':'ניסן','Iyar':'אייר','Sivan':'סיון','Tamuz':'תמוז','Av':'מנחם־אב','Elul':'אלול'};
const GM=['יאנואר','פעברואר','מערץ','אפריל','מיי','יוני','יולי','אויגוסט','סעפטעמבער','אקטאבער','נאוועמבער','דעצעמבער'];
const WD=['זונטאג','מאנטאג','דינסטאג','מיטוואך','דאנערשטאג','פרייטאג','שבת קודש'];
const WDS=['זונטאג','מאנטאג','דינסטאג','מיטוואך','דאנערשטאג','פרייטאג','שבת'];
const hebDate=t=>{const h=hp(t);return heb(h.d)+' '+HM[h.m];};
const hebDateY=t=>{const h=hp(t);return heb(h.d)+' '+HM[h.m]+' '+hebYear(h.y);};
const GMS=['יאנ׳','פעב׳','מערץ','אפר׳','מיי','יוני','יולי','אויג׳','סעפט׳','אקט׳','נאוו׳','דעצ׳'];
const gregShort=t=>{const d=new Date(t);return d.getUTCDate()+' '+GMS[d.getUTCMonth()];};
const gregFull=t=>{const d=new Date(t);return d.getUTCDate()+' '+GM[d.getUTCMonth()]+' '+d.getUTCFullYear();};
const iso=t=>new Date(t).toISOString().slice(0,10);
const fromIso=s=>{const [y,m,d]=s.split('-').map(Number);return ep(y,m-1,d);};

/* ---- Daf Yomi Bavli ---- */
const BAV=[['ברכות',2,64],['שבת',2,157],['עירובין',2,105],['פסחים',2,121],['שקלים',2,22],['יומא',2,88],['סוכה',2,56],['ביצה',2,40],['ראש השנה',2,35],['תענית',2,31],['מגילה',2,32],['מועד קטן',2,29],['חגיגה',2,27],['יבמות',2,122],['כתובות',2,112],['נדרים',2,91],['נזיר',2,66],['סוטה',2,49],['גיטין',2,90],['קידושין',2,82],['בבא קמא',2,119],['בבא מציעא',2,119],['בבא בתרא',2,176],['סנהדרין',2,113],['מכות',2,24],['שבועות',2,49],['עבודה זרה',2,76],['הוריות',2,14],['זבחים',2,120],['מנחות',2,110],['חולין',2,142],['בכורות',2,61],['ערכין',2,34],['תמורה',2,34],['כריתות',2,28],['מעילה',2,22],['קינים',23,25],['תמיד',26,33],['מידות',34,37],['נדה',2,73]];
const BAV_LEN=BAV.reduce((a,x)=>a+x[2]-x[1]+1,0);
function bavli(t){let n=Math.floor((t-ep(2020,0,5))/DAY);n=((n%BAV_LEN)+BAV_LEN)%BAV_LEN;for(const [nm,a,b] of BAV){const c=b-a+1;if(n<c)return{m:nm,d:a+n};n-=c;}}

/* ---- Yerushalmi Yomi (Vilna) ---- */
const YER=[['ברכות',68],['פאה',37],['דמאי',34],['כלאים',44],['שביעית',31],['תרומות',59],['מעשרות',26],['מעשר שני',33],['חלה',28],['ערלה',20],['ביכורים',13],['שבת',92],['עירובין',65],['פסחים',71],['ביצה',22],['ראש השנה',22],['יומא',42],['סוכה',26],['תענית',26],['שקלים',33],['מגילה',34],['חגיגה',22],['מועד קטן',19],['יבמות',85],['כתובות',72],['סוטה',47],['נדרים',40],['נזיר',47],['גיטין',54],['קידושין',48],['בבא קמא',44],['בבא מציעא',37],['בבא בתרא',34],['שבועות',44],['מכות',9],['סנהדרין',57],['עבודה זרה',37],['הוריות',19],['נדה',13]];
const YER_LEN=YER.reduce((a,x)=>a+x[1],0);
const YER_ANCHOR=ep(2022,10,14);
function yerSkips(Y){const m=ymap(Y);let tb=m.get('Av',9);if(wday(tb)===6)tb+=DAY;return [m.get('Tishri',10),tb];}
function yerSkipsBetween(a,b){ // count skip days in [a,b)
  let c=0;const y0=hp(a).y-1,y1=hp(b).y+1;for(let Y=y0;Y<=y1;Y++)for(const s of yerSkips(Y))if(s>=a&&s<b)c++;return c;}
function yerIsSkip(t){const Y=hp(t).y;return yerSkips(Y).includes(t);}
function yerushalmi(t){if(yerIsSkip(t))return null;let n;
  if(t>=YER_ANCHOR)n=Math.round((t-YER_ANCHOR)/DAY)-yerSkipsBetween(YER_ANCHOR,t);
  else n=-(Math.round((YER_ANCHOR-t)/DAY)-yerSkipsBetween(t,YER_ANCHOR));
  n=((n%YER_LEN)+YER_LEN)%YER_LEN;for(const [nm,c] of YER){if(n<c)return{m:nm,d:n+1};n-=c;}}

/* ---- Tehillim by Hebrew month day ---- */
const TEH=[[1,9],[10,17],[18,22],[23,28],[29,34],[35,38],[39,43],[44,48],[49,54],[55,59],[60,65],[66,68],[69,71],[72,76],[77,78],[79,82],[83,87],[88,89],[90,96],[97,103],[104,105],[106,107],[108,112],[113,118],[119,'א'],[119,'ב'],[120,134],[135,139],[140,144],[145,150]];
function tehillim(t){const h=hp(t);let d=h.d;const last=hp(t+DAY).d===1;
  const f=i=>{const [a,b]=TEH[i-1];if(a===119)return 'קי״ט · '+(b==='א'?'א–ל':'מ–ת');return a===b?heb(a):heb(a)+'–'+heb(b);};
  if(d===29&&last){const a=TEH[28][0],b=TEH[29][1];return heb(a)+'–'+heb(b);}
  return f(Math.min(d,30));}

/* ---- Holidays (diaspora) ---- */
function chanukahDay(t){const h=hp(t);if(!((h.m==='Kislev'&&h.d>=25)||(h.m==='Tevet'&&h.d<=3)))return 0;for(let i=0;i<8;i++){const u=t-i*DAY,g=hp(u);if(g.m==='Kislev'&&g.d===25)return i+1;}return 0;}
const NUM_F=['','א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ז׳','ח׳'];
function dayInfo(t){const h=hp(t),wd=wday(t);const L=[];let yt=false,fast=false,rc=false,cm=false;const sh=wd===6;
  const add=s=>L.push(s);
  if(h.m==='Tishri'){ if(h.d<=2){add('ראש השנה'+(h.d===2?' · ב׳':''));yt=true;}
    if(h.d===3&&!sh||h.d===4&&sh){add('צום גדליה');fast=true;}
    if(h.d===10){add('יום כיפור');yt=true;}
    if(h.d===15||h.d===16){add('סוכות'+(h.d===16?' · ב׳':''));yt=true;}
    if(h.d>=17&&h.d<=20){add('חול המועד סוכות');cm=true;}
    if(h.d===21)add('הושענא רבה');
    if(h.d===22){add('שמיני עצרת');yt=true;}
    if(h.d===23){add('שמחת תורה');yt=true;}}
  const n=chanukahDay(t);if(n)add('חנוכה · נר '+NUM_F[n]);
  if(h.m==='Tevet'&&h.d===10){add('עשרה בטבת');fast=true;}
  if(h.m==='Shevat'&&h.d===15)add('ט״ו בשבט');
  const adarFinal=h.m==='Adar'||h.m==='Adar II';
  if(h.m==='Adar I'&&h.d===14)add('פורים קטן');
  if(h.m==='Adar I'&&h.d===15)add('שושן פורים קטן');
  if(adarFinal){ if((h.d===13&&!sh)||(h.d===11&&wd===4)){add('תענית אסתר');fast=true;}
    if(h.d===14)add('פורים'); if(h.d===15)add('שושן פורים');}
  if(h.m==='Nisan'){ if(h.d===15||h.d===16){add('פסח'+(h.d===16?' · ב׳':''));yt=true;}
    if(h.d>=17&&h.d<=20){add('חול המועד פסח');cm=true;}
    if(h.d===21){add('שביעי של פסח');yt=true;} if(h.d===22){add('אחרון של פסח');yt=true;}}
  if(h.m==='Iyar'&&h.d===18)add('ל״ג בעומר');
  if(h.m==='Sivan'&&(h.d===6||h.d===7)){add('שבועות'+(h.d===7?' · ב׳':''));yt=true;}
  if(h.m==='Tamuz'&&((h.d===17&&!sh)||(h.d===18&&sh))){add('שבעה עשר בתמוז');fast=true;}
  if(h.m==='Av'&&((h.d===9&&!sh)||(h.d===10&&sh))){add('תשעה באב');fast=true;}
  if(h.m==='Av'&&h.d===15)add('ט״ו באב');
  const nx=hp(t+DAY);
  if(h.d===30){rc=true;add('ראש חודש '+HM[nx.m]);}
  else if(h.d===1&&h.m!=='Tishri'){rc=true;add('ראש חודש '+HM[h.m]);}
  return {h,wd,labels:L,yt,fast,rc,cm,sh};}
function shabbosTags(t){const T=[];const h=hp(t);
  const within=(m,d,a,b)=>{for(let i=a;i<=b;i++){const g=hp(t+i*DAY);if(m.includes(g.m)&&g.d===d)return true;}return false;};
  if(h.m==='Tishri'&&h.d>=3&&h.d<=9)T.push('שבת שובה');
  if(within(['Av'],9,0,7))T.push('שבת חזון');
  if(within(['Av'],9,-7,-1)||hp(t-7*DAY).m==='Av'&&hp(t-7*DAY).d===9)T.push('שבת נחמו');
  if(within(['Adar','Adar II'],1,0,6))T.push('שבת שקלים');
  if(within(['Adar','Adar II'],14,1,7))T.push('שבת זכור');
  if(within(['Nisan'],1,7,13))T.push('שבת פרה');
  if(within(['Nisan'],1,0,6))T.push('שבת החודש');
  if(within(['Nisan'],15,1,7))T.push('שבת הגדול');
  if(chanukahDay(t))T.push('שבת חנוכה');
  return T;}

/* ---- parsha lookup for any day ---- */
function parshaForDay(t){ // returns {names:[..], shabbos:t} of the coming Shabbos (or today if Shabbos)
  let s=t;while(wday(s)!==6)s+=DAY;const r=parshaOn(s);return {shabbos:s,names:r};}

/* ---- Zmanim for Monsey, worked out here, the same as Hebcal ----
   Hebcal's two services round differently, so both are copied:
   • netz / shkia (hebcal.com/zmanim, hebcal-go + noaa-go): the sun's apparent radius for the day of year,
     solar noon found in two refinements, then rounded to the nearest minute.
   • candle lighting / havdalah (hebcal.com/hebcal, @hebcal/core): radius 16′, the older solar-noon step,
     sunset cut to whole seconds; candles = sunset's minute − cm, havdalah = sunset's minute + hm (+1 from :30 on).
   NOAA solar calculator, sea level, refraction 34′. Checked minute for minute against Hebcal for 2026–2060. */
const LOC={lat:41.117866,lon:-74.082053,tz:'America/New_York'}; // Monsey, NY 10952 — Hebcal's point for the zip
/* apparent solar radius by day of year, in 1e-8 degrees (noaa-go solar_radius.go, LGPL-2.1, © E. Hershfeld / M. Radwin) */
const SRAD=[27108024,27108486,27108790,27108930,27108899,27108695,27108316,27107762,27107033,27106133,27105062,27103826,27102427,27100873,27099168,27097320,27095337,27093228,27091002,27088667,27086231,27083701,27081079,27078369,27075569,27072676,27069684,27066588,27063378,27060048,27056589,27052995,27049261,27045383,27041359,27037186,27032864,27028396,27023782,27019025,27014129,27009098,27003938,26998658,26993264,26987767,26982177,26976506,26970763,26964958,26959099,26953191,26947239,26941242,26935200,26929108,26922962,26916755,26910482,26904136,26897712,26891206,26884614,26877935,26871165,26864306,26857358,26850321,26843197,26835989,26828703,26821343,26813918,26806437,26798910,26791348,26783763,26776167,26768569,26760979,26753404,26745846,26738308,26730790,26723289,26715800,26708320,26700842,26693363,26685877,26678380,26670870,26663342,26655796,26648229,26640640,26633030,26625399,26617748,26610082,26602406,26594728,26587055,26579398,26571769,26564180,26556641,26549164,26541756,26534425,26527174,26520006,26512920,26505915,26498987,26492132,26485345,26478622,26471959,26465351,26458794,26452285,26445820,26439396,26433010,26426661,26420348,26414070,26407832,26401636,26395489,26389400,26383378,26377435,26371580,26365825,26360179,26354651,26349247,26343971,26338825,26333807,26328918,26324153,26319510,26314983,26310568,26306261,26302057,26297951,26293938,26290014,26286173,26282411,26278725,26275111,26271570,26268102,26264710,26261399,26258177,26255053,26252037,26249137,26246366,26243731,26241239,26238897,26236707,26234671,26232790,26231061,26229481,26228048,26226756,26225602,26224581,26223687,26222914,26222257,26221708,26221262,26220912,26220653,26220480,26220392,26220388,26220470,26220642,26220910,26221282,26221768,26222375,26223114,26223991,26225014,26226187,26227512,26228992,26230626,26232413,26234349,26236433,26238659,26241024,26243521,26246145,26248890,26251746,26254708,26257766,26260913,26264141,26267446,26270823,26274270,26277789,26281382,26285054,26288813,26292666,26296622,26300686,26304868,26309171,26313601,26318159,26322848,26327666,26332612,26337685,26342881,26348197,26353627,26359167,26364809,26370545,26376368,26382267,26388233,26394256,26400328,26406442,26412593,26418777,26424995,26431249,26437542,26443880,26450270,26456718,26463231,26469815,26476474,26483213,26490034,26496937,26503922,26510990,26518138,26525364,26532664,26540034,26547467,26554957,26562495,26570072,26577676,26585296,26592922,26600544,26608154,26615745,26623314,26630859,26638382,26645884,26653372,26660850,26668323,26675798,26683280,26690773,26698280,26705803,26713345,26720905,26728485,26736083,26743698,26751326,26758964,26766606,26774245,26781872,26789476,26797045,26804569,26812035,26819433,26826755,26833992,26841141,26848200,26855170,26862051,26868849,26875567,26882211,26888786,26895296,26901746,26908139,26914478,26920767,26927006,26933199,26939345,26945445,26951496,26957497,26963442,26969325,26975136,26980865,26986502,26992034,26997450,27002740,27007895,27012907,27017773,27022491,27027060,27031483,27035764,27039906,27043914,27047794,27051549,27055186,27058709,27062122,27065430,27068636,27071746,27074761,27077684,27080516,27083256,27085899,27088442,27090875,27093191,27095379,27097427,27099326,27101067,27102640,27104041,27105266,27106312,27107182,27107876,27108399];
function sunTimeUTC(y,m,d,rise,go){const R=Math.PI/180,lat=LOC.lat,W=-LOC.lon;
  let Y=y,M=m;if(M<=2){Y-=1;M+=12;}const A=Math.trunc(Y/100),B=2-A+Math.trunc(A/4);
  const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5,T=j=>(j-2451545)/36525;
  const L0=t=>{const l=280.46646+t*(36000.76983+0.0003032*t);return ((l%360)+360)%360;},Ma=t=>357.52911+t*(35999.05029-0.0001537*t),Ec=t=>0.016708634-t*(0.000042037+0.0000001267*t);
  const obl=t=>23+(26+(21.448-t*(46.815+t*(0.00059-t*0.001813)))/60)/60+0.00256*Math.cos((125.04-1934.136*t)*R);
  const decl=t=>{const a=Ma(t)*R;const C=Math.sin(a)*(1.914602-t*(0.004817+0.000014*t))+Math.sin(a+a)*(0.019993-0.000101*t)+Math.sin(a+a+a)*0.000289;
    const lam=L0(t)+C-0.00569-0.00478*Math.sin((125.04-1934.136*t)*R);return Math.asin(Math.sin(obl(t)*R)*Math.sin(lam*R))/R;};
  const eqt=t=>{const e=obl(t),l=L0(t),ec=Ec(t),a=Ma(t);let q=Math.tan(e/2*R);q*=q;
    return (q*Math.sin(2*l*R)-2*ec*Math.sin(a*R)+4*ec*q*Math.sin(a*R)*Math.cos(2*l*R)-0.5*q*q*Math.sin(4*l*R)-1.25*ec*ec*Math.sin(2*a*R))/R*4;};
  let rad=16/60;if(go){const mm=m,dd=(m===2&&d===29)?28:d;const doy=Math.round((Date.UTC(2050,mm-1,dd)-Date.UTC(2050,0,1))/864e5);rad=SRAD[doy]/1e8;}
  const Z=90+rad+34/60;
  const ha=dec=>{const h=Math.acos(Math.cos(Z*R)/(Math.cos(lat*R)*Math.cos(dec*R))-Math.tan(lat*R)*Math.tan(dec*R))/R;return rise?h:-h;};
  let noon;
  if(go){noon=W*4-eqt(T(jd+W/360));for(let i=0;i<2;i++)noon=720+W*4-eqt(T(jd+noon/1440));}
  else{const n1=720+W*4-eqt(T(jd+W/360));noon=720+W*4-eqt(T(jd-0.5+n1/1440));}
  const tn=T(jd+noon/1440);let u=720+4*(W-ha(decl(tn)))-eqt(tn);
  const t2=T(jd+u/1440);u=720+4*(W-ha(decl(t2)))-eqt(t2);
  u=((u%1440)+1440)%1440;if(!rise&&W*-1/15+u/60<6)u+=1440; // an evening that falls after 0:00 UTC
  return Date.UTC(y,m-1,d)+u*60000;}
function tzOffMin(t,tz){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'longOffset'}).formatToParts(new Date(t)).find(x=>x.type==='timeZoneName').value;const m=p.match(/GMT([+-])(\d+)(?::(\d+))?/);return m?(m[1]==='-'?-1:1)*(+m[2]*60+(+m[3]||0)):0;}catch(e){return -300;}}
const fmt12=m=>{const r=Math.floor(m);return ((Math.floor(r/60)%12)||12)+':'+String(r%60).padStart(2,'0');};
/* local seconds after midnight, on the day of t (any time that day, UTC) */
function sunLocalSec(t,rise,go){const d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,dd=d.getUTCDate();const ms=sunTimeUTC(y,m,dd,rise,go);
  const s=Math.floor(ms/1000); // whole seconds, as both Hebcal services count them before rounding
  return s-Date.UTC(y,m-1,dd)/1000+tzOffMin(ms,LOC.tz)*60;}
const roundMin=s=>{const m=Math.floor(s/60);return (s-m*60)>=30?m+1:m;};
const netzLocal=t=>fmt12(roundMin(sunLocalSec(t,true,true)));
const shkiaLocal=t=>fmt12(roundMin(sunLocalSec(t,false,true)));
function zmLocal(t,cm,hm){const wd=wday(t);const o={};
  if(wd===5||wd===6){const s=sunLocalSec(t,false,false),m=Math.floor(s/60);
    if(wd===5)o.c=fmt12(m-(+cm));
    if(wd===6)o.h=fmt12(m+(+hm)+((s-m*60)>=30?1:0));}
  return (o.c||o.h)?o:null;}

