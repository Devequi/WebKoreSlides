import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createPerformanceUniverse} from './createPerformanceUniverse';
import {createMuseum} from './createMuseum';

// One renderer / one root scene. The first five chapters share the museum.
export function createPresentationWorld(renderer,camera,invalidate,pbrTextures){
  const original=createPerformanceUniverse(renderer,camera),museum=createMuseum(camera,renderer,invalidate,pbrTextures);
  const scene=new T.Scene(),originalGroup=new T.Group(),museumGroup=new T.Group();
  originalGroup.add(...original.scene.children.slice());museumGroup.add(...museum.scene.children.slice());scene.add(originalGroup,museumGroup);
  let previous=-1,active=original;
  const environmentScene=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const environmentTarget=pmrem.fromScene(environmentScene);
  environmentScene.dispose();pmrem.dispose();
  scene.environment=environmentTarget.texture;scene.environmentIntensity=.3;
  function setChapter(index,step,options){
    const inMuseum=index>=0&&index<=4;active=inMuseum?museum:original;
    originalGroup.visible=!inMuseum;museumGroup.visible=inMuseum;
    scene.fog=active.scene.fog;scene.background=inMuseum?new T.Color(0x0b1820):null;
    const lowQuality=renderer.presentationQuality==='low';
    renderer.shadowMap.enabled=inMuseum && index!==0 && !lowQuality;renderer.shadowMap.type=T.PCFShadowMap;
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=inMuseum && !lowQuality;
    active.setChapter(index,step,{...options,previous});previous=index;
  }
  return {scene,setChapter,update:args=>active.update(args),diagnostics:()=>{const d=active.diagnostics(),a=original.diagnostics(),b=museum.diagnostics();return {...d,geometryBudget:a.geometryBudget+b.geometryBudget+1,textureBudget:a.textureBudget+b.textureBudget+12};},dispose(){original.dispose();museum.dispose();scene.clear();environmentTarget.dispose();}};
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
