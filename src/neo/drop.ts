// In canvas coordinates, the ears and body sit to the left of the display.
// The curled sleeping pose extends onto the keyboard.
export function overPet(x:number,y:number,asleep:boolean,laptop:boolean) {
  const cx=laptop?.33:.49;
  if(asleep && laptop) return ((x-.39)/.235)**2+((y-.64)/.205)**2<=1;
  return ((x-cx)/.218)**2+((y-.41)/.245)**2<=1 ||
    ((x-cx)/.212)**2+((y-.595)/.148)**2<=1;
}
