import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
// Keep visited rooms on the same renderer and select only the latest destination.
export function createPresentationWorld(renderer, camera, invalidate, onError) {
  const scene = new T.Scene();
  const rooms = new Map();
  const pending = new Map();
  let active, previous = -1, request = 0, disposed = false;
  const environment = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const target = pmrem.fromScene(environment);
  environment.dispose();
  pmrem.dispose();
  scene.environment = target.texture;
  scene.environmentIntensity = .3;

  async function loadRoom(key) {
    let room;
    if (key === 'museum') {
      const [{createMuseum}, textures] = await Promise.all([
        import('./createMuseum'), loadPresentationTextures(renderer)
      ]);
      if (disposed) {
        Object.values(textures).flatMap(Object.values).forEach(texture => texture.dispose());
        return;
      }
      room = createMuseum(camera, renderer, invalidate, textures);
    } else {
      const {createPerformanceUniverse} = await import('./createPerformanceUniverse');
      if (disposed) return;
      room = createPerformanceUniverse(renderer, camera);
    }
    room.scene.visible = false;
    scene.add(room.scene);
    rooms.set(key, room);
    return room;
  }

  async function setChapter(index, step, options) {
    const version = ++request;
    const museum = index <= 4;
    const key = museum ? 'museum' : 'universe';
    try {
      let room = rooms.get(key);
      if (!room) {
        if (!pending.has(key)) pending.set(key, loadRoom(key));
        room = await pending.get(key);
      }
      if (disposed || version !== request) return;
      if (active) active.scene.visible = false;
      active = room;
      room.scene.visible = true;
      scene.fog = room.scene.fog;
      scene.background = museum ? new T.Color(0x0b1820) : null;
      renderer.shadowMap.enabled = museum && index !== 0 && renderer.presentationQuality !== 'low';
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled;
      room.setChapter(index, step, {...options, previous});
      previous = index;
      invalidate();
    } catch (error) {
      pending.delete(key);
      if (!disposed && version === request) onError(error);
    }
  }
  return {
    scene, setChapter, get ready() { return Boolean(active); },
    update: args => active.update(args),
    diagnostics: () => active.diagnostics(),
    dispose() {
      disposed = true;
      rooms.forEach(room => room.dispose());
      scene.clear();
      target.dispose();
    }
  };
}

const textureFiles={
  concrete:{color:'Concrete033_4K-JPG/Color.jpg',normal:'Concrete033_4K-JPG/NormalGL.jpg',roughness:'Concrete033_4K-JPG/Roughness.jpg',ao:'Concrete033_4K-JPG/AmbientOcclusion.jpg'},
  metal010:{color:'Metal010_2K-JPG/Color.jpg',normal:'Metal010_2K-JPG/NormalGL.jpg',roughness:'Metal010_2K-JPG/Roughness.jpg',metalness:'Metal010_2K-JPG/Metalness.jpg'},
  metal063:{color:'Metal063_2K-JPG/Color.jpg',normal:'Metal063_2K-JPG/NormalGL.jpg',roughness:'Metal063_2K-JPG/Roughness.jpg',metalness:'Metal063_2K-JPG/Metalness.jpg'},
};
export function loadPresentationTextures(renderer){
  const loader=new T.TextureLoader(),loaded=[];
  const entries=Object.entries(textureFiles).flatMap(([material,maps])=>Object.entries(maps).map(([map,file])=>[material,map,file]));
  const tasks=entries.map(([material,map,file])=>new Promise((resolve,reject)=>{
    loader.load(`${import.meta.env.BASE_URL}textures/optimized/${file}`,texture=>{
      loaded.push(texture);texture.wrapS=texture.wrapT=T.RepeatWrapping;
      texture.repeat.set(material==='concrete'?4:2,material==='concrete'?4:2);
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      if(map==='color')texture.colorSpace=T.SRGBColorSpace;
      texture.needsUpdate=true;resolve([material,map,texture]);
    },undefined,reject);
  }));
  return Promise.all(tasks).then(items=>items.reduce((result,[material,map,texture])=>{
    (result[material]??={})[map]=texture;return result;
  },{})).catch(error=>{loaded.forEach(texture=>texture.dispose());throw error;});
}
