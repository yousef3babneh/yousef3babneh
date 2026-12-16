// Run from the repository root with GitHub's contributionCalendar response on stdin.
import {readFileSync, writeFileSync} from 'node:fs'
const {weeks} = JSON.parse(readFileSync(0,'utf8')).data.user.contributionsCollection.contributionCalendar
const days=weeks.flatMap(w=>w.contributionDays)
if(weeks.length<50 || weeks.length>54 || days.some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isInteger(d.contributionCount))) throw Error('Invalid calendar')
const total=days.reduce((v,d)=>v+d.contributionCount,0)
const title=readFileSync('.github/activity-title.txt','utf8').trim()
const step=975/weeks.length, size=step-4
const mid=i=>(52+(i+.5)*step).toFixed(1)
let grid='',months='',last=''
const route=[]
for(const [x,week] of weeks.entries()){
  let row=3,peak=0
  for(const day of week.contributionDays){
    const y=new Date(day.date).getUTCDay(),n=day.contributionCount
    if(n>peak){row=y;peak=n}
    const color=['#303030','#575757','#909090','#c1c1c1','#fff'][n===0?0:n<4?1:n<9?2:n<16?3:4]
    grid+='<rect x="'+(52+x*step+2).toFixed(1)+'" y="'+(146+y*18)+'" width="'+size.toFixed(1)+'" height="14" rx="2" fill="'+color+'"/>\n'
  }
  if(!peak)row=Math.round(3+2*Math.sin(.54*x))
  route.push(mid(x)+' '+(153+row*18))
  const month=week.contributionDays[0].date.slice(5,7)
  if(last && month!==last && x<weeks.length-1){
    months+='<text x="'+mid(x)+'" y="129">'+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(month)-1])+'</text>'
  }
  last=month
}
const path='M-200 207 L'+route.join(' L')+' L1300 207'
const snake=Array.from({length:12},(_,i)=>{
 const head=i===11
 const segment=head?'<rect x="-11" y="-9" width="22" height="18" rx="8" fill="white" stroke="black" stroke-width="2"/><circle cx="4" cy="-4" r="2"/><circle cx="4" cy="4" r="2"/><path d="M10 0h7l3 -3m-3 3 3 3" fill="none" stroke="white" stroke-width="1.6"/>':'<circle r="'+(3+i*.5)+'" fill="rgb('+Array(3).fill(84+i*16).join(',')+')" stroke="black" stroke-width="1.5"/>'
 return '<g>'+segment+'<animateMotion path="'+path+'" rotate="auto" dur="15s" begin="-'+(2+i*.113).toFixed(3)+'s" repeatCount="indefinite"/></g>'
}).join('')
const stamp=days.at(-1).date
writeFileSync('art/activity.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="312" viewBox="0 0 1080 312">
<title>${total.toLocaleString('en-US')} contributions through ${stamp}</title>
<style>@media(prefers-color-scheme:light){.calendar{filter:invert(1)}}</style>
<g class="calendar">
<g transform="translate(52 6)">${title}</g>
<text x="1026" y="65" text-anchor="end" font-family="Georgia,serif" font-size="32" fill="white">${total.toLocaleString('en-US')} contributions</text>
<g font-family="Consolas,monospace" font-size="18" fill="#bbb">${months}</g>
${grid}
<g>${snake}</g></g>
</svg>\n`)
