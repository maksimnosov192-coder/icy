export const RACE_SECONDS=60
export const PREP_SECONDS=30
export function advanceRace(distance:number,speed:number,signal:number,dt:number,boostHold=0){
 const step=Math.max(0,Math.min(dt,.1))
 const strength=Math.max(0,Math.min(1,signal))
 // A short hesitation keeps the boost; ordinary speech already beats every rival.
 const hold=strength>.05?.65:Math.max(0,boostHold-step)
 const target=hold>0?.012+.052*(.85+.15*strength):.012
 const response=target>speed?6:.85
 const nextSpeed=speed+(target-speed)*(1-Math.exp(-step*response))
 return {distance:distance+nextSpeed*step,speed:nextSpeed,boostHold:hold}
}
export function raceRank(distance:number,bots:number[]){return 1+bots.filter(d=>d>distance).length}
