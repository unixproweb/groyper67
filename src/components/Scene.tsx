import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { store } from '../store'
import LightEntity from './LightEntity'

const NOISE = `uniform float uT;uniform vec3 uM;uniform float uA;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
float nz(vec3 p){vec3 a=floor(p);vec3 d=p-a;d=d*d*(3.-2.*d);vec4 b=a.xxyy+vec4(0.,1.,0.,1.);vec4 k1=perm(b.xyxy);vec4 k2=perm(k1.xyxy+b.zzww);vec4 c=k2+a.zzzz;vec4 k3=perm(c);vec4 k4=perm(c+1.);vec4 o1=fract(k3*(1./41.));vec4 o2=fract(k4*(1./41.));vec4 o3=o2*d.z+o1*(1.-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.-d.x);return o4.y*d.y+o4.x*(1.-d.y);}
float disp(vec3 p){float n=nz(p*1.3+uT*.25)+nz(p*2.7-uT*.4)*.35;float k=max(0.,dot(normalize(p),normalize(uM+1e-4)))*length(uM);return (n-.5)*uA*2.+pow(k,3.)*.45;}
`
const NORMAL = `vec3 pp=position;float e=.02;vec3 t1=normalize(cross(normal,vec3(0.,1.,.01)));vec3 t2=cross(normal,t1);float d0=disp(pp);vec3 p1=pp+t1*e+normal*disp(pp+t1*e);vec3 p2=pp+t2*e+normal*disp(pp+t2*e);vec3 p0=pp+normal*d0;vec3 objectNormal=normalize(cross(p1-p0,p2-p0));if(dot(objectNormal,normal)<0.)objectNormal=-objectNormal;
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`

function makeEnv(gl: THREE.WebGLRenderer) { // entorno procedural: negro con tiras de luz
  const c = document.createElement('canvas'); c.width = 512; c.height = 256
  const x = c.getContext('2d')!; x.fillStyle = '#030304'; x.fillRect(0, 0, 512, 256)
  const s = (a: number, b: number, w: number, h: number, col: string) => { x.fillStyle = col; x.fillRect(a, b, w, h) }
  s(40,30,14,200,'#2f6bff'); s(150,20,60,10,'#fff'); s(260,60,6,140,'#cfd8ea'); s(360,90,90,8,'#fff'); s(470,30,10,190,'#8b5cf6'); s(110,150,26,70,'#5cf2c4'); s(300,170,34,12,'#8b5cf6'); s(0,236,512,20,'#1b2740'); s(200,120,40,40,'#4f7dff')
  const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace
  const pm = new THREE.PMREMGenerator(gl); const env = pm.fromEquirectangular(tex).texture; tex.dispose(); pm.dispose(); return env
}


const RINGS: [number, number, number, number, number][] = [[1.95, 1.25, .2, .35, .2], [2.3, .45, .9, -.25, .12], [2.7, 1.0, -.7, .18, -.09]] // radio, rotX, rotY, velocidad, fase
function Rings() {
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame(st => { const t = st.clock.elapsedTime; refs.current.forEach((g, i) => { if (g) g.rotation.z = (store.reduce ? 0 : t) * RINGS[i][3] + RINGS[i][4] * 6 }) })
  return (<>{RINGS.map(([r, rx, ry], i) => (
    <group key={i} rotation={[rx, ry, 0]}>
      <group ref={el => { refs.current[i] = el }}>
        <mesh><torusGeometry args={[r, .0035, 8, 220]} /><meshBasicMaterial color={0xcfd8ea} transparent opacity={.38} /></mesh>
        <mesh position={[r, 0, 0]}><sphereGeometry args={[.03, 16, 16]} /><meshBasicMaterial color={i === 1 ? 0x4f7dff : 0xffffff} /></mesh>
      </group>
    </group>))}</>)
}

function Blob() {
  const ref = useRef<THREE.Mesh>(null!)
  const s = useRef({ mx: 0, my: 0, sc: 0 })
  const gl = useThree(st => st.gl)
  const mobile = useThree(st => st.size.width) < 760
  const uni = useMemo(() => ({ uT: { value: 0 }, uM: { value: new THREE.Vector3() }, uA: { value: .28 } }), [])
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: 0xdfe4ee, metalness: 1, roughness: .08, envMap: makeEnv(gl), envMapIntensity: 1.6 })
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uni)
      sh.vertexShader = NOISE + sh.vertexShader
        .replace('#include <beginnormal_vertex>', NORMAL)
        .replace('#include <begin_vertex>', 'vec3 transformed=position+normal*d0;')
    }
    return m
  }, [gl, uni])

  useFrame(st => {
    const q = s.current, red = store.reduce
    q.mx += (store.mx - q.mx) * .05; q.my += (store.my - q.my) * .05; q.sc += (store.sc - q.sc) * .06
    const t = st.clock.elapsedTime, aspect = st.size.width / st.size.height
    uni.uT.value = red ? 0 : t
    uni.uM.value.set(q.mx * 1.1, q.my * 1.1, .6).multiplyScalar(red ? 0 : 1)
    const grow = store.ready ? Math.min(1, (performance.now() - store.t0) / 2200) : 0
    const m = ref.current
    m.rotation.y = t * .12 + q.mx * .4; m.rotation.x = -q.my * .25 + t * .04
    const fade = 1 - Math.min(1, Math.max(0, (q.sc - .12) / .7)); const fe = fade * fade * (3 - 2 * fade)
    m.visible = fe > .01
    m.scale.setScalar((.2 + .8 * (1 - Math.pow(1 - grow, 3))) * (1 + q.sc * .9) * fe)
    const tx = [1.9, -2, 1.9, 0][store.cur] * (aspect > 1 ? 1 : 0) * Math.min(1, q.sc * 2)
    m.position.x += (tx - m.position.x) * .04
    st.camera.position.z = aspect < .8 ? 9 : 6.2
  })
  return <mesh ref={ref} material={mat}><icosahedronGeometry args={[1.55, mobile ? 32 : 64]} /><Rings /></mesh>
}

function Particles() {
  const ref = useRef<THREE.Points>(null!)
  const mobile = useThree(st => st.size.width) < 760
  const arr = useMemo(() => {
    const n = mobile ? 250 : 600, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { a[i*3] = (Math.random()-.5)*14; a[i*3+1] = (Math.random()-.5)*8; a[i*3+2] = (Math.random()-.5)*8-1 }
    return a
  }, [mobile])
  useFrame(st => { const p = ref.current; p.rotation.y = st.clock.elapsedTime * .01 + store.mx * .05; p.position.y = store.sc * .6 })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /></bufferGeometry>
      <pointsMaterial color={0x9fb4e8} size={.022} transparent opacity={.55} depthWrite={false} />
    </points>
  )
}

export default function Scene() {
  return (
    <div className="gl" aria-hidden="true">
      <Canvas dpr={[1, 1.75]} camera={{ fov: 38, position: [0, 0, 6.2], near: .1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}>
        <Blob /><LightEntity /><Particles />
        <pointLight color={0x2f6bff} intensity={220} distance={20} position={[-4, 2, -2]} />
        <pointLight color={0x8b5cf6} intensity={140} distance={20} position={[4, -2, -1]} />
        <pointLight color={0x5cf2c4} intensity={70} distance={16} position={[0, -3, 2]} />
        <directionalLight intensity={2.4} position={[3, 4, 5]} />
      </Canvas>
    </div>
  )
}
