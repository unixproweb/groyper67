import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { store } from '../store'

/* Entidad de luz: una nube de partículas que evoluciona con el scroll.
   0 NUBE → 1 GALAXIA → 2 RED NEURONAL (cerebro) → 3 ORBE.
   Todo ocurre en el vertex shader: 4 posiciones objetivo por partícula + un uniform de progreso. */

const rnd = () => Math.random()
const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2
const dirOnSphere = () => { const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u); return [s * Math.cos(a), u, s * Math.sin(a)] as const }

function build(n: number) {
  const cloud = new Float32Array(n * 3), gal = new Float32Array(n * 3), brain = new Float32Array(n * 3), orb = new Float32Array(n * 3), r = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) {
    const k = i * 3
    // NUBE: gaussiana irregular
    const [dx, dy, dz] = dirOnSphere(), cr = 3.0 * Math.pow(rnd(), .62) * (.75 + .25 * Math.sin(dx * 3 + dy * 2))
    cloud[k] = dx * cr * 1.15; cloud[k + 1] = dy * cr * .78; cloud[k + 2] = dz * cr * .8 - .6
    // GALAXIA: 3 brazos espirales + bulbo, inclinada
    let gx: number, gy: number, gz: number
    if (rnd() < .16) { gx = gauss() * .55; gy = gauss() * .35; gz = gauss() * .55 }
    else {
      const t = Math.pow(rnd(), .75), rad = .15 + t * 3.5, arm = Math.floor(rnd() * 3) * 2.0944, ang = t * 6.6 + arm + gauss() * (.45 * (1 - t) + .12)
      gx = Math.cos(ang) * rad; gz = Math.sin(ang) * rad; gy = gauss() * .14 * (1 - t * .55)
    }
    const tl = -1.05, ct = Math.cos(tl), st = Math.sin(tl)
    gal[k] = gx; gal[k + 1] = gy * ct - gz * st; gal[k + 2] = gy * st + gz * ct
    // CEREBRO: dos hemisferios con pliegues + cerebelo + tronco, visto de perfil
    let bx: number, by: number, bz: number
    const q = rnd()
    if (q < .78) {
      const [ux, uy, uz] = dirOnSphere(), sx = rnd() < .5 ? -1 : 1
      const f = .09 * Math.sin(5 * ux + 3 * uy) * Math.sin(4 * uz + 2 * uy) + .05 * Math.sin(9 * uy + 7 * uz) + .03 * Math.sin(14 * ux * sx + 11 * uz)
      const inner = rnd() < .22 ? .35 + rnd() * .55 : 1
      bx = sx * (Math.abs(ux) * 1.0 + .07) * (1 + f) * inner; by = uy * (1 + f) * inner * (uy < 0 ? .8 : 1); bz = uz * 1.5 * (1 + f) * inner
    } else if (q < .93) { const [ux, uy, uz] = dirOnSphere(); bx = ux * .55; by = uy * .38 - .78; bz = uz * .5 - 1.0 }
    else { bx = gauss() * .1; by = -.85 - rnd() * .85; bz = -.25 + gauss() * .12 }
    brain[k] = bz * 1.35; brain[k + 1] = by * 1.35 + .1; brain[k + 2] = -bx * 1.35 // giro: el eje largo queda horizontal
    // ORBE: cáscara fina + núcleo suave
    const [ox, oy, oz] = dirOnSphere(), orr = rnd() < .82 ? 1.75 + gauss() * .05 : rnd() * 1.4
    orb[k] = ox * orr; orb[k + 1] = oy * orr; orb[k + 2] = oz * orr
    r[i * 4] = rnd(); r[i * 4 + 1] = rnd(); r[i * 4 + 2] = rnd(); r[i * 4 + 3] = .35 + rnd() * .65
  }
  return { cloud, gal, brain, orb, r }
}

const VERT = `
attribute vec3 aG; attribute vec3 aB; attribute vec3 aO; attribute vec4 aR;
uniform float uS,uT,uPx,uAmp; uniform vec3 uM;
varying vec3 vC; varying float vA;
void main(){
  vec3 a,b; float f;
  if(uS<1.){a=position;b=aG;f=uS;}else if(uS<2.){a=aG;b=aB;f=uS-1.;}else{a=aB;b=aO;f=clamp(uS-2.,0.,1.);}
  float k=clamp(f*1.5-aR.x*.5,0.,1.); k=k*k*(3.-2.*k);
  vec3 p=mix(a,b,k);
  float mid=sin(k*3.14159);
  vec3 w=vec3(sin(aR.y*40.+uT*.6),sin(aR.z*40.+uT*.5),cos(aR.w*40.+uT*.7));
  p+=w*(.05+mid*.85)*uAmp;
  p*=1.+.035*sin(uT*.7+aR.x*2.)*uAmp;
  vec3 d=p-uM; float r2=dot(d.xy,d.xy); float m=exp(-r2*1.4);
  p+=vec3(normalize(d.xy+1e-4)*.55,.3)*m*uAmp; p.xy+=vec2(-d.y,d.x)*m*.35*uAmp;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=(1.8+aR.w*3.6)*uPx*(4.6/-mv.z);
  float rad=length(p.xy)*.28+sin(uT*.25+aR.y*6.)*.18+aR.x*.35;
  vec3 mint=vec3(.12,.92,.62), vio=vec3(.5,.22,1.), blu=vec3(.12,.35,1.);
  vC=mix(mix(mint,vio,smoothstep(.1,.75,rad)),blu,smoothstep(.85,1.2,rad)*.5)*(.55+aR.w*.7);
  vA=(.55+.75*aR.w)*(1.-.3*mid);
}`
const FRAG = `
uniform float uOp; varying vec3 vC; varying float vA;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a; gl_FragColor=vec4(vC*1.15,min(1.,a*vA*uOp*1.4)); }`

const GLOW_V = `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const GLOW_F = `uniform float uOp,uT; varying vec2 vU;
void main(){ vec2 c=vU-.5; float d=length(c); float g=exp(-d*d*9.);
  vec3 col=mix(vec3(.56,.36,.97),vec3(.36,.95,.77),.5+.5*sin(uT*.2+c.x*3.));
  gl_FragColor=vec4(col,g*uOp); }`

// [ y(px de scroll al centro de pantalla), estado, opacidad ]
type Anchor = [number, number, number]
const STAGES = ['NUBE', 'GALAXIA', 'RED', 'ORBE']
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export default function LightEntity() {
  const mobile = useThree(s => s.size.width) < 760
  const n = mobile ? 3500 : 9000
  const g = useRef<THREE.Group>(null!), pts = useRef<THREE.Points>(null!), glow = useRef<THREE.Mesh>(null!)
  const anchors = useRef<Anchor[]>([]), frame = useRef(0), sNow = useRef(0), last = useRef(-1)
  const data = useMemo(() => build(n), [n])
  const geo = useMemo(() => {
    const ge = new THREE.BufferGeometry()
    ge.setAttribute('position', new THREE.BufferAttribute(data.cloud, 3)); ge.setAttribute('aG', new THREE.BufferAttribute(data.gal, 3))
    ge.setAttribute('aB', new THREE.BufferAttribute(data.brain, 3)); ge.setAttribute('aO', new THREE.BufferAttribute(data.orb, 3)); ge.setAttribute('aR', new THREE.BufferAttribute(data.r, 4))
    ge.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20)
    return ge
  }, [data])
  const u = useMemo(() => ({ uS: { value: 0 }, uT: { value: 0 }, uPx: { value: 1 }, uAmp: { value: 1 }, uM: { value: new THREE.Vector3() }, uOp: { value: 0 } }), [])
  const gu = useMemo(() => ({ uOp: { value: 0 }, uT: { value: 0 } }), [])

  const measure = () => {
    const H = innerHeight, Y = scrollY, top = (s: string) => { const e = document.querySelector(s) as HTMLElement | null; return e ? e.getBoundingClientRect().top + Y : null }
    const man = document.querySelector('#manifesto') as HTMLElement | null
    const cap = document.querySelector('.cap') as HTMLElement | null, lb = document.querySelectorAll('.lb'), wk = document.getElementById('work'), cnt = document.querySelector('.cnt') as HTMLElement | null
    if (!cap || !wk || lb.length < 2 || !cnt) { anchors.current = []; return }
    const c = (e: Element) => { const r = e.getBoundingClientRect(); return r.top + Y + r.height / 2 }
    const wt = top('#work')!, wb = wt + wk.offsetHeight, ct = top('.cnt')!
    anchors.current = [[H * .5, 0, .85], [man ? c(man) : H * 1.2, .4, .5], [c(cap), 1, .9], [wt - H * .1, 1, .25], [(wt + wb) / 2, 1.5, .15], [wb + H * .1, 2, .25], [c(lb[0]), 2, .85], [c(lb[1]), 2, .85], [ct, 2.6, .3], [ct + cnt.offsetHeight * .4, 3, 1]]
    void top
  }

  useFrame((st, dt) => {
    if (!(frame.current++ % 90)) measure()
    const A = anchors.current, yc = scrollY + innerHeight * .5, t = store.reduce ? 0 : st.clock.elapsedTime
    let s = 0, op = .6
    if (A.length) {
      if (yc <= A[0][0]) { s = A[0][1]; op = A[0][2] } else if (yc >= A[A.length - 1][0]) { const z = A[A.length - 1]; s = z[1]; op = z[2] }
      else for (let i = 0; i < A.length - 1; i++) if (yc <= A[i + 1][0]) { const f = (yc - A[i][0]) / Math.max(1, A[i + 1][0] - A[i][0]); s = A[i][1] + (A[i + 1][1] - A[i][1]) * f; op = A[i][2] + (A[i + 1][2] - A[i][2]) * f; break }
    }
    sNow.current += (s - sNow.current) * (store.reduce ? 1 : Math.min(1, dt * 4))
    const ss = sNow.current, aspect = st.size.width / st.size.height, wide = aspect > 1
    u.uS.value = ss; u.uT.value = t; u.uPx.value = Math.min(st.gl.getPixelRatio(), 2) * 1.9; u.uAmp.value = store.reduce ? 0 : 1
    u.uOp.value = op * (mobile ? .8 : 1) * Math.min(1, store.ready ? (performance.now() - store.t0) / 1800 : 0)
    gu.uOp.value = u.uOp.value * .34; gu.uT.value = t
    // posición / escala por estado (desktop: a un lado para no tapar el texto)
    const X = [0, 2.1, 0, 2.5], Sc = [1, 1.1, .95, 1]
    const i0 = Math.min(2, Math.floor(ss)), f = ss - i0, ex = (X[i0] + (X[i0 + 1] - X[i0]) * f) * (wide ? 1 : 0), es = (Sc[i0] + (Sc[i0 + 1] - Sc[i0]) * f) * (mobile ? .72 : 1)
    g.current.position.x += (ex - g.current.position.x) * .06; g.current.position.y = .05 + Math.sin(ss * 1.6) * .1
    g.current.scale.setScalar(es)
    g.current.rotation.y = t * .06 + store.mx * .25; g.current.rotation.x = -store.my * .12
    // ratón → coordenadas locales del grupo (aprox. plano z=0)
    const wy = Math.tan(THREE.MathUtils.degToRad(38) / 2) * st.camera.position.z
    u.uM.value.set((store.mx * wy * aspect - g.current.position.x) / es, (store.my * wy - g.current.position.y) / es, 0)
    const label = Math.round(ss)
    if (label !== last.current) { last.current = label; dispatchEvent(new CustomEvent('stage', { detail: STAGES[label] })) }
    void sm; void pts; void glow
  })
  return (
    <group ref={g}>
      <mesh ref={glow} position={[0, 0, -1.4]} scale={[1, 1, 1]}>
        <planeGeometry args={[11, 11]} />
        <shaderMaterial vertexShader={GLOW_V} fragmentShader={GLOW_F} uniforms={gu} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <points ref={pts} geometry={geo} frustumCulled={false}>
        <shaderMaterial vertexShader={VERT} fragmentShader={FRAG} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}
