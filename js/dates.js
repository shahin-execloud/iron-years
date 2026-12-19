/* Iron Years: every date in two calendars (4.3).
   A date is shown in the Persian solar calendar and in the Gregorian calendar. In Farsi the Persian date comes first,
   in English the Gregorian one. Month names are in the person's language; in Farsi both dates are written with
   Persian digits.
   The conversion is plain arithmetic, so it needs no internet and gives the same answer on every phone.
   A date is a string 'YYYY-MM-DD' (Gregorian), as everywhere else in the app. */
'use strict';
const J_MONTHS=[['Farvardin','فروردین'],['Ordibehesht','اردیبهشت'],['Khordad','خرداد'],['Tir','تیر'],['Mordad','مرداد'],['Shahrivar','شهریور'],
 ['Mehr','مهر'],['Aban','آبان'],['Azar','آذر'],['Dey','دی'],['Bahman','بهمن'],['Esfand','اسفند']];
const G_MONTHS=[['January','ژانویه','Jan'],['February','فوریه','Feb'],['March','مارس','Mar'],['April','آوریل','Apr'],['May','مه','May'],['June','ژوئن','Jun'],
 ['July','ژوئیه','Jul'],['August','اوت','Aug'],['September','سپتامبر','Sep'],['October','اکتبر','Oct'],['November','نوامبر','Nov'],['December','دسامبر','Dec']];
/* Gregorian year, month, day to Persian (Jalali) year, month, day. Correct for the years 1800 to 2123,
   which tests/v43.js compares day by day with the browser's own Persian calendar. */
function toJalali(gy,gm,gd){const gdm=[0,31,59,90,120,151,181,212,243,273,304,334];const gy2=gm>2?gy+1:gy;
  let days=355666+365*gy+Math.floor((gy2+3)/4)-Math.floor((gy2+99)/100)+Math.floor((gy2+399)/400)+gd+gdm[gm-1];
  let jy=-1595+33*Math.floor(days/12053);days%=12053;jy+=4*Math.floor(days/1461);days%=1461;
  if(days>365){jy+=Math.floor((days-1)/365);days=(days-1)%365}
  return days<186?{y:jy,m:1+Math.floor(days/31),day:1+days%31}:{y:jy,m:7+Math.floor((days-186)/30),day:1+(days-186)%30}}
const gParts=d=>({y:+d.slice(0,4),m:+d.slice(5,7),day:+d.slice(8,10)});
const jParts=d=>{const g=gParts(d);return toJalali(g.y,g.m,g.day)};
/* One date in one calendar. cal: 'j' Persian or 'g' Gregorian. o: {year: show the year, long: full Gregorian month name in English} */
function calDate(d,cal,li,o){o=o||{};const p=cal==='j'?jParts(d):gParts(d);
  const mon=cal==='j'?J_MONTHS[p.m-1][li]:(li?G_MONTHS[p.m-1][1]:G_MONTHS[p.m-1][o.long?0:2]);
  const t=p.day+' '+mon+(o.year===false?'':' '+p.y);return li?fa(t):t}
const calOrder=li=>li?['j','g']:['g','j'];
/* Both calendars as text: '19 Dec 2026 (28 Azar 1405)' in English, the Persian date first in Farsi. */
function dualDate(d,o){if(!/^\d{4}-\d\d-\d\d$/.test(String(d)))return String(d==null?'':d);const li=LI();const [a,b]=calOrder(li);return calDate(d,a,li,o)+' ('+calDate(d,b,li,o)+')'}
/* Both calendars as two parts, the second one quieter, for headings and rows. */
function dualHtml(d,o){if(!/^\d{4}-\d\d-\d\d$/.test(String(d)))return esc(d);const li=LI();const [a,b]=calOrder(li);
  return `<span class="dual" data-date="${d}"><span class="d1">${esc(calDate(d,a,li,o))}</span> <span class="d2">${esc(calDate(d,b,li,o))}</span></span>`}
/* A month heading in both calendars. The first calendar names the month on the screen; the other one names the one or two
   months it overlaps: 'December 2026 (Azar – Dey 1405)'. first and last are the first and last day shown. */
function dualMonth(first,last){const li=LI();const [a,b]=calOrder(li);const P=c=>c==='j'?jParts:gParts;const nm=(c,m)=>c==='j'?J_MONTHS[m-1][li]:G_MONTHS[m-1][li?1:0];
  const p=P(a)(first);const s=P(b)(first),e=P(b)(last);
  const other=s.m===e.m?nm(b,s.m)+' '+s.y:s.y===e.y?nm(b,s.m)+' – '+nm(b,e.m)+' '+e.y:nm(b,s.m)+' '+s.y+' – '+nm(b,e.m)+' '+e.y;
  return li?{main:fa(nm(a,p.m)+' '+p.y),other:fa(other)}:{main:nm(a,p.m)+' '+p.y,other}}
/* The day number of the other calendar, shown small in each cell of the month grid. */
const otherDay=d=>(LI()?gParts(d):jParts(d)).day;
if(typeof module!=='undefined'&&module.exports)module.exports={toJalali,J_MONTHS,G_MONTHS};
