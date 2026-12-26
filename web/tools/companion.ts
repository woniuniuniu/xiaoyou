import { KuroCatEngine3D } from '../../src/catEngine3d';
import { citrusCat } from '../../src/catSkins';
import { catAudio } from '../../src/audio';

export function adopt(canvas:HTMLCanvasElement,finish:string) {
  catAudio.setEnabled(false);
  const cat = new KuroCatEngine3D(canvas,{embedded:true,maxDprCap:2});
  cat.setPurrAllowed(false);
  cat.setCatSkin(citrusCat);
  cat.setRenderStyle('3d');
  cat.setKeyboardConfig('macbook','cat',true);
  cat.setNotebookMode(true);
  cat.setNeoFinish(finish);
  cat.resize();
  cat.start();
  return cat;
}
