import { Component, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

const gold = <meshStandardMaterial color="#D6B77A" metalness={1} roughness={0.22} />
const small = matchMedia('(max-width: 768px)').matches

function Crown() {
  return <group>
    {[-0.45, 0.25].map(y => <mesh key={y} position-y={y} rotation-x={Math.PI / 2}><torusGeometry args={[1.2, 0.09, 16, 80]} />{gold}</mesh>)}
    <mesh position-y={-0.1}><cylinderGeometry args={[1.2, 1.2, 0.6, 64, 1, true]} /><meshStandardMaterial color="#B9975B" metalness={1} roughness={0.3} side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 10 }, (_, i) => {
      const a = i / 10 * Math.PI * 2, h = i % 2 ? 0.7 : 1.15
      return <group key={i} position={[Math.cos(a) * 1.2, 0.25, Math.sin(a) * 1.2]}>
        <mesh position-y={h / 2}><coneGeometry args={[0.2, h, 4]} />{gold}</mesh>
        <mesh position-y={h + 0.08}><sphereGeometry args={[0.11, 20, 20]} />{gold}</mesh>
        <mesh position-y={-0.35}><octahedronGeometry args={[0.13]} /><meshStandardMaterial color="#8a1c3c" metalness={0.6} roughness={0.1} /></mesh>
      </group>
    })}
  </group>
}

function World({ intro }) {
  const crown = useRef(), rings = useRef(), dust = useRef()
  useFrame(({ camera, pointer, clock }, dt) => {
    const t = clock.elapsedTime
    const page = scrollY / innerHeight
    const k = 1 - Math.exp(-2 * dt)
    const x = intro || small ? 0 : Math.sin(page * 1.3) * -3
    const y = intro ? -0.2 : small ? 2.6 : 1.8 - Math.min(page, 1) * 1.5
    crown.current.position.lerp(new THREE.Vector3(x, y, 0), k)
    crown.current.scale.lerp(new THREE.Vector3().setScalar(intro ? 1 : 0.55), k)
    crown.current.rotation.y += dt * 0.4
    camera.position.lerp(new THREE.Vector3(pointer.x * 0.8, pointer.y * 0.5 + 0.6, intro ? Math.max(6, 14 - t * 2.5) : 8), k)
    camera.lookAt(0, 0, 0)
    rings.current.rotation.set(t * 0.1 + page * 0.5, t * 0.15, 0)
    dust.current.position.set(pointer.x * 0.6, pointer.y * 0.4 + Math.sin(t * 0.3) * 0.2, 0)
  })
  return <>
    <group ref={crown} position-y={-4}><Float speed={1.5} rotationIntensity={0.3}><Crown /></Float></group>
    <group ref={rings}>{[4, 5.2].map((r, i) => <mesh key={r} rotation-x={i + 1}><torusGeometry args={[r, 0.015, 8, 160]} />{gold}</mesh>)}</group>
    <group ref={dust}><Sparkles count={small ? 250 : 1800} scale={[18, 11, 8]} size={2} speed={0.35} color="#D6B77A" /></group>
    <spotLight position={[4, 7, 5]} intensity={150} angle={0.5} penumbra={1} color="#ffe2aa" />
    <Environment resolution={128}>
      <Lightformer intensity={3} position={[0, 4, 4]} scale={[8, 2, 1]} />
      <Lightformer intensity={2} color="#D6B77A" position={[-5, 0, 2]} scale={[2, 6, 1]} />
      <Lightformer intensity={1.5} color="#ffffff" position={[5, 1, 1]} scale={[1, 5, 1]} />
    </Environment>
  </>
}

class Safe extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export default function Scene({ intro }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div aria-hidden="true" className={`fixed inset-0 pointer-events-none ${intro ? 'z-50 bg-ink' : 'z-0'}`}>
    <Safe><Canvas camera={{ position: [0, 0.6, 14], fov: 45 }} dpr={[1, small ? 1.25 : 1.75]} eventSource={document.body} eventPrefix="client" frameloop={still ? 'demand' : 'always'}><World intro={intro} /></Canvas></Safe>
  </div>
}
