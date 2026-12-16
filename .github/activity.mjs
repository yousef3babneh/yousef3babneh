// Read the contributionCalendar query from stdin, as in workflows/activity.yml.
import {readFileSync, writeFileSync} from 'node:fs'
const weeks = JSON.parse(readFileSync(0,'utf8')).data.user.contributionsCollection.contributionCalendar.weeks
const days = weeks.flatMap(week=>week.contributionDays)
if (weeks.length<50 || weeks.length>54 || !days.length || days.some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isInteger(d.contributionCount)||d.contributionCount<0)) throw Error('Invalid contribution data')
const total = days.reduce((s,d)=>s+d.contributionCount,0).toLocaleString('en-US')
const step = 836/weeks.length
const cells = weeks.map((week,i)=>week.contributionDays.map(day=>{
  const n = day.contributionCount
  const level = n===0?0:n<4?1:n<9?2:n<16?3:4
  const x = (26+(i+.5)*step-5.7).toFixed(1)
  const y = 1467+new Date(day.date).getUTCDay()*19
  return '<rect x="'+x+'" y="'+y+'" rx=".9" width="11.4" height="11.4" fill="url(#blue'+level+')"><title>'+day.date+' · '+n+'</title></rect>'
}).join('')).join('\n')
const palette = [['#56728d','#304963'],['#91bce3','#4e7496'],['#b1d7fa','#719dc2'],['#dfedff','#95bde8'],['#fffdf1','#d5e3ff']]
const gradients=palette.map(([hi,lo],i)=>'<linearGradient id="blue'+i+'" x2="0.7" y2="1"><stop stop-color="'+hi+'"/><stop offset="1" stop-color="'+lo+'"/></linearGradient>').join('')
// An undulating spine. Each pair of scales follows the head with a fixed time delay.
const route='M-370 1540 Q-270 1460 -190 1520 T29 1540 C146 1430 194 1633 312 1545 S444 1483 529 1544 S654 1490 727 1514 S826 1574 907 1526 S1060 1529 1175 1560'
const snake=Array.from({length:74},(_,i)=>{
  const r=(1.15+9.8*Math.sin(Math.pow(i/74,.9)*2.43)).toFixed(2)
  const scale='<ellipse rx="5.2" ry="'+r+'" fill="url(#scales)" stroke="#8d683e" stroke-width=".5"/><path d="M-2 -3 L1 0 -2 3 -4 0Z" fill="#806643" opacity="'+Math.min(.8,i/22).toFixed(2)+'"/>'
  const head='<path d="M22 0 Q40 -2 49 4 M38 0L48 -3" stroke="#e8c695" fill="none" stroke-width="1.7"/><path d="M-10 -7 Q-2 -19 19 -10L28 -5 Q34 0 28 5L19 10 Q-2 19 -10 7Z" fill="url(#scales)" stroke="#876c45" stroke-width="1.5"/><path d="M-7 0L2 -4 10 0 2 4Z" fill="#9a6d37"/><g fill="#151c26" stroke="#fff3b8" stroke-width="1.5"><circle cx="14" cy="-6" r="3"/><circle cx="14" cy="6" r="3"/></g>'
  return '<g>'+(i===73?head:scale)+'<animateMotion dur="16s" begin="-'+(5+i*.045).toFixed(3)+'s" rotate="auto" repeatCount="indefinite"><mpath xlink:href="#trail"/></animateMotion></g>'
}).join('\n')
const chart=`<defs>${gradients}
<linearGradient id="scales" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b59055"/><stop offset=".21" stop-color="#fff9dc"/><stop offset=".5" stop-color="#ddb677"/><stop offset=".8" stop-color="#f7e8be"/><stop offset="1" stop-color="#7a593d"/></linearGradient>
<path id="trail" d="${route}"/>
<clipPath id="bounds"><rect x="12" y="1454" width="863" height="155" rx="12"/></clipPath></defs>
<text x="858" y="1428" text-anchor="end" fill="#f4f4f0" font-size="40" font-family="Georgia, Times New Roman, serif">${total} contributions</text>
${cells}<g class="moving" clip-path="url(#bounds)">${snake}</g>`
const template=readFileSync('.github/atlas.svg','utf8')
const svg=template.replace('{{TITLE}}',total+' contributions through '+days.at(-1).date).replace('{{CALENDAR}}',chart)
writeFileSync('art/activity.svg',svg)

