// Diagonal pairs share a stance. During contact the foot moves backwards
// at the forward velocity of the body. Only the returning paw is lifted.
export function footfall(cycle:number, side:number, hind:boolean) {
  const phase=(cycle+((side<0)!==hind ? .5 : 0))%1;
  const reach=hind?.27:.29;
  if(phase<.5) return {stride:reach*(1-4*phase), lift:0};
  const swing=(phase-.5)*2;
  return {stride:-reach*Math.cos(Math.PI*swing), lift:(hind?.135:.175)*Math.sin(Math.PI*swing)**2};
}
