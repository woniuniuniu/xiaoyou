// Original palettes inspired by the four Neo finishes, not calibrated hardware samples.
export const finishes = {
  citrus:{name:'柑橘黄色',cap:'#fffdec',ink:'#48442f',metal:'#eee990',edge:'#99964b',pad:'#dfdb83',lid:'#d9d772',
    paper:'#fffac3',bands:['#ffff5f','#ffec00','#8dda00','#4ce4bb','#b5fbef'],fur:{}},
  blush:{name:'桃粉色',cap:'#fff4f6',ink:'#584046',metal:'#f6dedb',edge:'#b39294',pad:'#e9cdcc',lid:'#e7c9c9',
    paper:'#ffe0f4',bands:['#ffd8f6','#ff77c7','#f10a9e','#d389d6','#90defd'],
    fur:{furColor:'#fff2ea',maskColor:'#f8abb0',flankColor:'#ef9da7',earOuterColor:'#f5929e',earInnerColor:'#ff7f8b',
      earTuftColor:'#fff2ed',tailColor:'#f59da5',eyeColorTop:'#773050',eyeColorBottom:'#ffba7b',
      armColor:'#fdd4cf',eyeRimColor:'#733448',accentColor:'#f99bb4',accentSideColor:'#e97792'}},
  indigo:{name:'靛蓝色',cap:'#dce4f2',ink:'#262e43',metal:'#515c77',edge:'#282f45',pad:'#48536c',lid:'#48516b',
    paper:'#c1eeff',bands:['#03e2ff','#0082fe','#0810e8','#9b90f6','#ffe0cb'],
    fur:{furColor:'#e8edff',maskColor:'#3f527c',flankColor:'#485882',earOuterColor:'#3b496c',earInnerColor:'#efacb5',
      earTuftColor:'#d7dcf9',tailColor:'#3c4b72',eyeColorTop:'#223961',eyeColorBottom:'#64deff',
      armColor:'#94a5cc',eyeRimColor:'#233156',accentColor:'#9ab0ff',accentSideColor:'#4a5b85'}},
  silver:{name:'银色',cap:'#fafafa',ink:'#3d3d41',metal:'#eeeff2',edge:'#89909c',pad:'#d9dce2',lid:'#c7ccd4',
    paper:'#f4eaff',bands:['#dfa7ff','#8d3ffa','#3412c7','#77b8de','#b5eac5'],
    fur:{furColor:'#f2f4fa',maskColor:'#aab4c5',flankColor:'#b4bfce',earOuterColor:'#97a6bb',earInnerColor:'#f6b6b6',
      earTuftColor:'#f6f7fc',tailColor:'#a0acc2',eyeColorTop:'#635332',eyeColorBottom:'#ffc967',
      armColor:'#dde3ee',eyeRimColor:'#465160',accentColor:'#dce6f7',accentSideColor:'#96a2b7'}},
};
export type Finish = keyof typeof finishes;
export function finishKey(key:unknown):Finish {
  return typeof key==='string' && Object.hasOwn(finishes,key) ? key as Finish : 'citrus';
}
