export function scheduledState(state, now=new Date()) {
 if(!state?.items?.length)return state;
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 const date=`${parts.year}-${parts.month}-${parts.day}`, time=`${parts.hour}:${parts.minute}`, day=new Date(date+'T12:00:00Z').getUTCDay();
 const blocks=Array.isArray(state.schedule)?state.schedule:[];
 const active=blocks.filter(b=>b.start<=date&&date<=b.end&&b.from<=time&&time<b.to&&b.days?.includes(day)&&b.items?.length).sort((a,b)=>b.priority-a.priority||String(a.id).localeCompare(String(b.id)))[0];
 const {schedule,...base}=state;return active?{...base,items:active.items}:base;
}