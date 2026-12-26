// Miniature keepsakes. All coordinates use +Z towards the camera.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

window.renderWidgetArt = () => {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true});
  const scene = new T.Scene(), root = new T.Group();
  scene.add(root);
  const pi = Math.PI;
  const world = new T.Scene();
  world.background = new T.Color(.17,.185,.22);
  function boxLight(x,y,z,w,h,power) {
    const lamp = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({ color:new T.Color(...power),side:T.DoubleSide }));
    lamp.position.set(x,y,z); lamp.lookAt(0,0,0); world.add(lamp);
  }
  boxLight(-4,6,2,7,4,[3.4,3.3,3.2]);
  boxLight(5,3,-2,2,6,[4.7,4.8,5.8]);
  boxLight(-5,0,-1,1.7,6,[2.4,2.4,2.6]);
  boxLight(0,-4,2,7,2,[.6,.54,.49]);
  boxLight(0,1.3,5,5,1,[.05,.05,.05]);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(world,.01).texture;
  scene.environmentIntensity = 1.18;
  const key = new T.DirectionalLight(0xfff9f1,1.64);
  key.position.set(-4,6,6); scene.add(key,new T.HemisphereLight(0xfffbef,0xffdbb4,.46));
  const bounce = new T.DirectionalLight(0xe0edff,.52);
  bounce.position.set(4,.7,3); scene.add(bounce);
  const output = {};
  function save(name,width,height,worldWidth) {
    const h = worldWidth*height/width;
    const camera=new T.OrthographicCamera(-worldWidth/2,worldWidth/2,h/2,-h/2,.01,60);
    camera.position.z=20;
    renderer.setSize(width,height,false);
    renderer.render(scene,camera);
    output[name] = renderer.domElement.toDataURL('image/webp',.97);
    root.clear();
  }
  const group = (parent,x=0,y=0,z=0) => {
    const obj = new T.Group(); parent.add(obj); obj.position.set(x,y,z); return obj;
  };
  const satin = (color,roughness=.34,metalness=.06) =>
    new T.MeshStandardMaterial({color,roughness,metalness});
  const gloss = color => new T.MeshPhysicalMaterial({
    color,metalness:.1,roughness:.22,clearcoat:.4,clearcoatRoughness:.14,
  });
  const steel = satin(0xb7c4d0,.23,.9);
  const pearl = satin(0xfff9e9,.3,.12);
  const coal = satin(0x211d22,.26,.13);
  const eyeMat = gloss(0x10211e);
  const ball = new T.SphereGeometry(1,64,40);
  function mesh(parent,geo,mat,x=0,y=0,z=0) {
    const obj = new T.Mesh(geo,mat);
    obj.position.set(x,y,z); parent.add(obj); return obj;
  }
  function oval(parent,mat,x,y,z,a,b=a,c=a) {
    const o = mesh(parent,ball,mat,x,y,z); o.scale.set(a,b,c); return o;
  }
  function relief(parent,shape,mat,x,y,z,r=.025,thickness=.04) {
    return mesh(parent,new T.ExtrudeGeometry(shape,{depth:thickness,bevelSize:r,
      bevelThickness:r,bevelSegments:9,curveSegments:48}),mat,x,y,z);
  }
  function disk(parent,mat,r,thickness,bevel,z=0) {
    const s = new T.Shape();
    s.absarc(0,0,r-bevel,0,2*pi,false);
    return relief(parent,s,mat,0,0,z-thickness/2+bevel,bevel,thickness-2*bevel);
  }
  function ring(parent,mat,r,w,z) {
    return mesh(parent,new T.TorusGeometry(r,w,18,100),mat,0,0,z);
  }
  function stroke(parent,mat,pts,r) {
    const line = new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    mesh(parent,new T.TubeGeometry(line,32,r,14,false),mat);
    for(const i of [0,pts.length-1])oval(parent,mat,...pts[i],r);
  }
  function fish(parent,mat) {
    oval(parent,mat,-.08,0,0,.4,.25,.078);
    oval(parent,coal,-.29,.035,.063,.04);
    const s=new T.Shape(); s.moveTo(.17,0);s.lineTo(.45,.2);s.lineTo(.45,-.2);
    s.closePath();relief(parent,s,mat,0,0,-.022,.036,.04);
  }
  function paw(parent,mat){
    const s = new T.Shape();
    s.moveTo(-.4,-.27);s.bezierCurveTo(-.4,-.12,-.18,.12,0,.12);
    s.bezierCurveTo(.18,.12,.4,-.12,.4,-.27);s.bezierCurveTo(.4,-.52,.2,-.39,0,-.39);
    s.bezierCurveTo(-.2,-.39,-.4,-.52,-.4,-.27);
    relief(parent,s,mat,0,0,0,.046,.04);
    for(const side of [-1,1]){
      oval(parent,mat,.185*side,.364,.034,.138,.185,.073).rotation.z=-.19*side;
      oval(parent,mat,.493*side,.15,.034,.116,.16,.067).rotation.z=-.55*side;
    }
  }
  function star(parent,mat){
    const s=new T.Shape();
    s.moveTo(0,.58);
    for(const [x,y] of [[-.58,0],[0,-.58],[.58,0],[0,.58]]) s.quadraticCurveTo(0,0,x,y);
    relief(parent,s,mat,0,0,0,.04,.035);
  }
  function heart(parent,mat) {
    const s=new T.Shape();
    s.moveTo(0,-.46);
    s.bezierCurveTo(-.98,.17,-.33,.74,0,.28); s.bezierCurveTo(.33,.74,.98,.17,0,-.46);
    relief(parent,s,mat,0,0,0,.046,.032);
  }
  function kitty(parent,happy=false) {
    const g = group(parent);
    const butter = satin(0xfff1c8,.45),gold = satin(0xffc658,.46);
    for(const side of [-1,1]) {
      const ear = group(g,.615*side,.41,-.03);
      ear.rotation.z = -.32*side;
      const s = new T.Shape();s.moveTo(-.29,-.1);s.lineTo(0,.46);s.lineTo(.29,-.1);s.closePath();
      relief(ear,s,gold,0,0,-.08,.095,.17);
      const inner = group(ear,0,.038,.168);
      inner.scale.setScalar(.66);
      relief(inner,s,satin(0xffaa86),0,0,0,.05,.015);
    }
    oval(g,butter,0,-.04,0,.966,.759,.726);
    for(const side of [-1,1]) {
      oval(g,gold,.248*side,.51,.436,.087,.181,.106).rotation.set(-.77,0,-side*.18);
      const eye = group(g,.354*side,-.034,.674);
      eye.rotation.y=side*.27;
      if(happy)stroke(eye,coal,[[-.12,-.015,.025],[-.05,.04,.04],[.045,.04,.04],[.12,-.015,.025]],.028);
      else {
        oval(eye,satin(0x387a64),0,0,0,.153,.175,.084);
        oval(eye,eyeMat,0,.015,.017,.133,.153,.084);
        oval(eye,pearl,-.045,.082,.092,.032);
      }
      oval(g,satin(0xffb691,.49),.547*side,-.196,.569,.102,.054,.042).rotation.y=.58*side;
      stroke(g,coal,[[0,-.18,.719],[.046*side,-.224,.71],[.11*side,-.195,.707]],.014);
    }
    oval(g,satin(0x8e4c3b),0,-.139,.723,.066,.043,.034);
    const sprout=group(g,0,.688,.14);
    stroke(sprout,satin(0x52732e),[[0,0,0],[.005,.103,0],[-.05,.167,0]],.024);
    oval(sprout,satin(0x83bb3d),.135,.13,.009,.203,.084,.065).rotation.z=.45;
    g.rotation.set(.045,-.16,-.075);
    return g;
  }
  for(const happy of [false,true]) {
    kitty(group(root,0,-.08,0),happy);save(happy?'joy':'cat',256,256,2.14);
  }
  // Coins are fanned around the cat on a shallow arc.
  const faces=[star,paw,heart,fish,null,star,paw,heart,fish];
  const colors=[0x7158fc,0xff8657,0x9acdfb,0xdafa36,0xfccb44,0x526efa,0xff714b,0xb8a5ff,0x66dfb6];
  for(let i=0;i<9;i++) {
    const d=i-4,a=Math.abs(d);
    const c=group(root,Math.sign(d)*[0,1.27,1.99,2.76,3.46][a],-.04+a*.014,-a*.56);
    c.rotation.set(-.12 + .035*d,-Math.sign(d)*[0,1.09,.96,.82,.68][a],.08*d,'YXZ');
    c.scale.setScalar(1.06-a*.07);
    const m = gloss(colors[i]);
    disk(c,m,1,.26,.087);
    ring(c,satin(colors[i],.18,.29),.875,.026,.134);
    if(faces[i]){
      const detail = group(c,0,0,.15);
      detail.scale.setScalar(1.09);
      faces[i](detail,i===3?coal:pearl);
    }else{
      disk(c,gloss(0xffdf6f),.852,.06,.025,.131);
      const mascot = group(c,0,-.048,.26); mascot.scale.set(.759,.759,.5);
      kitty(mascot);
    }
  }
  save('rewards',940,290,8.56);
  const can=group(root,0,-.012,0);
  can.rotation.set(.41,-.22,-.19,'ZXY');
  const sideways=group(can);
  sideways.rotation.x=-pi/2;
  disk(sideways,gloss(0xff783f),.77,1.02,.05);
  for(const sign of [-1,1]) {
    disk(sideways,steel,.795,.099,.042,.527*sign);
    ring(sideways,steel,.756,.042,.568*sign);
  }
  disk(sideways,satin(0x95a2ae,.32,.78),.69,.037,.016,.562);
  ring(sideways,steel,.51,.014,.586);
  const tab=ring(sideways,steel,.18,.061,.628);tab.scale.set(.72,1.13,.57);tab.position.y=.14;
  oval(sideways,steel,0,-.112,.597,.111,.14,.038);
  const mark=group(can,0,0,.746);
  mark.scale.set(1.05,1.05,.55);fish(mark,pearl);
  save('can',220,220,2.08);
  const treat=group(root);
  treat.rotation.set(-.16,-.33,-.4);
  const teal=gloss(0x28c7a9),mint=satin(0xa1f1d2);
  mesh(treat,new RoundedBoxGeometry(.71,1.83,.42,8,.206),teal);
  for(const d of [-1,1]){
    mesh(treat,new RoundedBoxGeometry(.83,.22,.106,5,.04),mint,0,d*.88,0);
    mesh(treat,new RoundedBoxGeometry(.72,.065,.367,5,.03),mint,0,d*.56,0);
    for(let i=-4;i<5;i++)oval(treat,teal,i*.083,d*.885,.04,.017,.059,.02);
  }
  const badge=group(treat,0,.02,.2);badge.scale.set(.47,.47,.48);paw(badge,pearl);
  save('treat',220,220,2.22);
  renderer.dispose();
  return output;
};
