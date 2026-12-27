export const RACE_SECONDS=60
export const PREP_SECONDS=30
export const IDLE_SPEED = .006

export function voiceSignal(rms: number, sensitivity: number) {
 const threshold = .004 + (100 - sensitivity) * .00018
 return Math.max(0, Math.min(1, (rms - threshold) / (.008 + threshold * .35)))
}

export function advanceRace(distance:number,speed:number,signal:number,dt:number,boostHold=0){
 const step=Math.max(0,Math.min(dt,.1))
 const strength=Math.max(0,Math.min(1,signal))
 // Keep momentum between words. Only sustained silence triggers braking.
 const hold = strength > .05 ? .55 : Math.max(0, boostHold - step)
 const target = IDLE_SPEED + .043 * strength
 const response = target > speed ? 2.8 : hold > 0 ? 0 : 1.45
 const nextSpeed=speed+(target-speed)*(1-Math.exp(-step*response))
 return {distance:distance+nextSpeed*step,speed:nextSpeed,boostHold:hold}
}
export function raceRank(distance:number,bots:number[]){return 1+bots.filter(d=>d>distance).length}
