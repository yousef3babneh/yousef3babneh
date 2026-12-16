import {readFileSync, writeFileSync} from 'node:fs'

const {weeks}=JSON.parse(readFileSync(0, 'utf8')).data.user.contributionsCollection.contributionCalendar
const days=weeks.flatMap(week=>week.contributionDays)
if(weeks.length<50||weeks.length>54||days.some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isInteger(d.contributionCount)||d.contributionCount<0))throw Error('Invalid contribution calendar')
const count=days.reduce((n,d)=>n+d.contributionCount,0).toLocaleString('en-US')
const title=readFileSync('.github/activity-title.txt','utf8').trim()
const width=1002/weeks.length
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
let prev=0,labels='',squares=''
const stops=[]
for(const [i,{contributionDays}] of weeks.entries()){
 const x=39+(i+.5)*width
 const month=Number(contributionDays[0].date.slice(5,7))
 if(prev&&prev!==month&&x<1012)labels+='<text x="'+x.toFixed(1)+'" y="124">'+months[month-1]+'</text>'
 prev=month
 for(const {date,contributionCount:n} of contributionDays){
  const y=143+new Date(date).getUTCDay()*19
  const level=n===0?0:n<4?1:n<9?2:n<16?3:4
  squares+='<rect x="'+(x-7.4).toFixed(1)+'" y="'+y+'" width="14.8" height="14.8" rx="2" class="l'+level+'"><title>'+date+' · '+n+'</title></rect>\n'
 }
 const peak=contributionDays.reduce((a,b)=>a.contributionCount>b.contributionCount?a:b)
 const row=peak.contributionCount?new Date(peak.date).getUTCDay():3+2.2*Math.sin(.46*i)
 stops.push([x,150.4+19*row])
}
// Quadratic curves keep the snake close to each week's busiest day.
const route='M-220 203 '+stops.map(([x,y],i)=>{
 const [u,v]=stops[i+1]||[1280,203]
 return 'Q'+x.toFixed(1)+' '+y.toFixed(1)+' '+((x+u)/2).toFixed(1)+' '+((y+v)/2).toFixed(1)
}).join(' ')+' L1280 203'
const parts=Array.from({length:32},(_,i)=>{
 const radius=(1.3+Math.min(i,27)*.3).toFixed(1)
 const head='<path d="M13 0h9l5 4m-5-4 5-4" stroke="#ff3440" stroke-width="2.6" fill="none"/><path d="M-11 -7Q-3 -14 10 -9L17 -4V4L10 9Q-3 14 -11 7Z" fill="#fa303f" stroke="#31070b" stroke-width="1.6"/><circle cx="6" cy="-5" r="2.6" fill="white"/><circle cx="6" cy="5" r="2.6" fill="white"/>'
 const body='<circle r="'+radius+'" fill="'+(i%4===0?'#f63642':'#fff7ec')+'" stroke="#281b1c" stroke-width="1.1"/>'
 return '<g>'+(i===31?head:body)+'<animateMotion dur="17s" rotate="auto" begin="-'+(3.7+i*.088).toFixed(3)+'s" repeatCount="indefinite"><mpath xlink:href="#route"/></animateMotion></g>'
}).join('\n')
const artwork=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="304" viewBox="0 0 1080 304">
<title>${count} contributions through ${days.at(-1).date}</title>
<style>
.paper{fill:#faf6ef}.label{fill:#c1bdbb}.l0{fill:#27292e}.l1{fill:#70212c}.l2{fill:#b41e2b}.l3{fill:#fa3642}.l4{fill:#ff9392}
@media(prefers-color-scheme:light){.paper{fill:#17181c}.label{fill:#484347}.l0{fill:#e7e5e5}.l1{fill:#ffbcbc}.l2{fill:#fa6167}.l3{fill:#da1a2b}.l4{fill:#870b19}}
@media(prefers-reduced-motion:reduce){#snake{display:none}}
</style>
<defs><path id="route" d="${route}"/><clipPath id="box"><rect x="28" y="132" width="1024" height="150" rx="4"/></clipPath></defs>
${title}
<g stroke="#ed2d39" stroke-width="1.7" fill="none"><path d="M371 56H503M571 56H708 M424 50H503M571 50H650 M424 62H503M571 62H650 M511 45V67 M563 45V67 M521 56L537 38L553 56L537 74Z"/><path fill="#ed2d39" d="M531 56L537 48L543 56L537 64Z"/></g>
<text x="1038" y="68" class="paper" text-anchor="end" font-size="32" font-family="Georgia,serif">${count} contributions</text>
<g class="label" font-family="Consolas,monospace" font-size="19">${labels}</g>
${squares}<g id="snake" clip-path="url(#box)">${parts}</g>
</svg>\n`
writeFileSync('art/activity.svg',artwork)
