import * as T from '../../../../js/vendor/three/three.module.js'
import { GLTFLoader } from '../../../../js/vendor/three/GLTFLoader.js'
import { createKayaAnimator } from '../../../../js/ui/kaya-animation.js'

const {sin,cos,PI}=Math
const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
const pulse=(t,start,length)=>t<start||t>start+length?0:sin(PI*(t-start)/length)**2

// Two extra, relative pose targets on the fur mesh, in bind coordinates.
// The inner edge stays attached. The tip rotates out and a little backwards.
function ears(body){
  const g=body.geometry, p=g.attributes.position
  g.morphTargetsRelative=true
  g.morphAttributes.position=[-1,1].map(side=>{
    const v=new Float32Array(p.count*3)
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*side, y=p.getY(i), z=p.getZ(i)
      const w=smooth(.163,.237,x)*smooth(.195,.35,y)*smooth(-.06,.12,z)
      const a=.42*w
      v[3*i]=side*((cos(a)-1)*(x-.21)+sin(a)*(y-.256))
      v[3*i+1]=-sin(a)*(x-.21)+(cos(a)-1)*(y-.256)
      v[3*i+2]=-.046*w
    }
    return new T.BufferAttribute(v,3)
  })
  body.updateMorphTargets()
}

export async function makeView(host,buffer,fail){
  const manager=new T.LoadingManager()
  let missing=false
  manager.onError=()=>{missing=true}
  const model=await new GLTFLoader(manager).parseAsync(buffer,'')
  const scene=new T.Scene(), pivot=new T.Group()
  scene.add(pivot);pivot.add(model.scene)
  let renderer,canvas,animator,disposed=false
  function lost(e){e.preventDefault();fail()}
  function destroy(){
    if(disposed)return
    disposed=true
    canvas?.removeEventListener('webglcontextlost',lost)
    animator?.destroy()
    const resources=new Set()
    scene.traverse(m=>{
      if(!m.isMesh)return
      resources.add(m.geometry)
      if(m.skeleton)resources.add(m.skeleton)
      resources.add(m.material)
      for(const field of Object.values(m.material))if(field?.isTexture)resources.add(field)
    })
    for(const obj of resources){obj.dispose();obj.image?.close?.()}
    scene.clear();renderer?.dispose()
    if(renderer && !renderer.getContext().isContextLost())renderer.forceContextLoss()
    canvas?.remove()
  }
  try{
    if(missing)throw Error('Texture manquante')
    const joints={}, lids=[]
    let skin
    model.scene.traverse(m=>{
      if(m.isBone)joints[m.name]=m
      if(m.morphTargetDictionary?.Blink!==undefined)lids.push(m)
      if(m.name==='Kayabody'||m.name==='Kaya_body')skin=m
    })
    const {head,spine,jaw,tail0,tail1,tail2,tail3}=joints
    if(!skin||!head||!spine||!jaw||!tail3||lids.length!==2)throw Error('Squelette inattendu')
    // Clear the painted eyelash ridge on the right eyelid. All three shapes
    // use the same local offset, preserving the folded pose when open.
    for(const lid of lids){
      const p=lid.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        const x=p.getX(i)
        p.setZ(i,p.getZ(i)+(x<0?.016:.006))
      }
    }
    const original=lids.map(l=>[...l.morphTargetInfluences])
    ears(skin)
    animator=createKayaAnimator(model.scene,model.animations)
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
    canvas=renderer.domElement
    canvas.setAttribute('aria-hidden','true')
    canvas.addEventListener('webglcontextlost',lost)
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.16
    renderer.setClearColor(0,0)
    const camera=new T.PerspectiveCamera(31,1,.05,12)
    camera.position.set(0,.15,2.46)
    camera.lookAt(0,.035,0)
    scene.add(new T.HemisphereLight(0xfff5e6,0xffc595,1.65))
    const key=new T.DirectionalLight(0xffefd8,2.45)
    key.position.set(3,5,4)
    const rim=new T.DirectionalLight(0xffdc98,3.8)
    rim.position.set(3,3,-4)
    const fill=new T.DirectionalLight(0xfffaff,1.05)
    fill.position.set(-4,1,3)
    scene.add(key,rim,fill)
    function resize(){
      const dim=Math.round(Math.max(32,Math.min(860,host.clientWidth*Math.min(devicePixelRatio,2))))
      renderer.setSize(dim,dim,false)
    }
    resize()
    host.append(canvas)
    const jawAtRest=jaw.quaternion.clone()
    const base=Object.values(joints).map(j=>[j,j.quaternion.clone(),j.scale.clone()])
    const axis=new T.Vector3(), rot=new T.Quaternion(), parent=new T.Quaternion()
    function rotate(j,x,y,z,angle){
      j.parent.getWorldQuaternion(parent).invert()
      axis.set(x,y,z).applyQuaternion(parent)
      j.quaternion.premultiply(rot.setFromAxisAngle(axis,angle))
    }
    let yaw=0,pitch=0,turn=-.32,pet=0,elapsed=0
    function paint(s,dt){
      const on=!s.still, t=s.still?0:s.time
      const damp=(a,b,rate=6)=>on?T.MathUtils.damp(a,b,rate,dt):b
      // Undo additive offsets before the animation mixer reuses cached tracks.
      for(const [j,q,v] of base){j.quaternion.copy(q);j.scale.copy(v)}
      lids.forEach((lid,i)=>lid.morphTargetInfluences.splice(0,2,...original[i]))
      elapsed+=on?dt:0
      const clip=animator.update({state:s.clip},elapsed,on)
      for(const [j,q,v] of base){q.copy(j.quaternion);v.copy(j.scale)}
      lids.forEach((lid,i)=>original[i].splice(0,2,...lid.morphTargetInfluences))
      turn=damp(turn,s.side ? -.96 : s.quiz ? 0 : -.34,4)
      camera.position.z=2.46+Math.max(0,-turn-.34)*.6
      pivot.rotation.y=turn
      pivot.position.x=(.108+.09*Math.max(0,-turn-.34))*sin(turn)
      pet=damp(pet,s.pet?1:0,5)
      const breath=on?(s.breathing?2.45*sin(t*1.85):sin(t*2.35)+.14*sin(t*4.7)):0
      spine.scale.x*=1+.017*breath
      spine.scale.z*=1+.012*breath
      const neutral=s.quiz||s.rest
      const gaze=neutral?0:s.gazeX
      yaw=damp(yaw,neutral?0:gaze*.49+(s.side?0:-turn*.89),7)
      pitch=damp(pitch,neutral?0:s.gazeY*.29,7)
      rotate(head,0,1,0,yaw)
      rotate(head,1,0,0,pitch-.15*pet+.018*breath)
      rotate(head,0,0,1,pet*(.22+.055*sin(t*5))+(neutral?0:-.085*gaze))
      if(on&&s.mouth!==undefined){
        jaw.quaternion.copy(jawAtRest)
        jaw.rotateX(-.22*s.mouth)
      }
      const blink=on?Math.max(pulse(t%7.7,2.4,.31),pulse(t%7.7,2.84,.22),pulse(t%7.7,6,.26)):0
      for(const lid of lids){
        const weights=lid.morphTargetInfluences
        const b=Math.max(blink,pet,s.rest?1:0,weights[0]*.5+weights[1])
        weights[0]=2*Math.min(b,1-b);weights[1]=Math.max(0,2*b-1)
      }
      const twitch=on&&!neutral?t%5.8:-1
      skin.morphTargetInfluences[0]=Math.max(.66*pet,.87*pulse(twitch,.8,.42),s.ear?1:0)
      skin.morphTargetInfluences[1]=Math.max(.66*pet,.8*pulse(twitch,1.13,.37),s.ear ? .52 : 0)
      if(on&&!neutral){
        const wave=sin(t*(s.play?4:1.55))
        ;[tail0,tail1,tail2,tail3].forEach((bone,i)=>{
          rotate(bone,0,0,1,(i===0?-.44:-.065)+(.15+.04*i)*sin(t*(s.play?4:1.55)-i*.63))
        })
        rotate(head,0,0,1,.018*wave)
      }
      renderer.render(scene,camera)
      canvas.dataset.clip=clip
      canvas.dataset.triangles=renderer.info.render.triangles
      canvas.dataset.pose=[head.quaternion.y,skin.morphTargetInfluences[0],lids[0].morphTargetInfluences[1],turn].map(v=>v.toFixed(3)).join(' ')
    }
    return {paint,resize,destroy}
  } catch(e){destroy();throw e}
}
