'use client'

import { Environment, Lightformer } from '@react-three/drei'

export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.28 * intensity} color="#ffe7cb" />
      <hemisphereLight args={['#fff0da', '#2b130a', 0.45 * intensity]} />

      {/* Primary food-studio overhead key light casting crisp soft shadows */}
      <directionalLight
        position={[3.8, 5.5, 3.6]}
        intensity={2.65 * intensity}
        color="#ffe4c4"
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-2.8}
        shadow-camera-right={2.8}
        shadow-camera-top={2.8}
        shadow-camera-bottom={-2.8}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Warm caramel rim / edge-backlight for chocolate gloss and craggy silhouettes */}
      <directionalLight position={[-4.5, 2.8, -3.5]} intensity={1.9 * intensity} color="#e2b480" />

      {/* Neutral soft golden edge-kicker for crisp toasted crust & ganache specular highlights */}
      <directionalLight position={[4.2, 1.4, -3.8]} intensity={1.05 * intensity} color="#f5d9b5" />

      {/* Cool-neutral soft fill on shadow side for natural crevice separation */}
      <directionalLight position={[-3.2, -1.2, 4.2]} intensity={0.95 * intensity} color="#eef2f6" />

      {/* Soft cream under-bounce accent */}
      <pointLight position={[0.4, -2.6, 2.8]} intensity={3.2 * intensity} color="#ffe2bd" distance={10} decay={2} />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#fff4e4"
          position={[1.5, 5.2, 3.2]}
          rotation-x={Math.PI / 3}
          scale={[7, 3.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#d99a5b"
          position={[-5.2, 1.5, -2.2]}
          rotation-y={Math.PI / 2}
          scale={[6, 2.4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.65}
          color="#ffe0b5"
          position={[4.2, 2.4, 3.8]}
          rotation-y={-Math.PI / 4}
          scale={2.6}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#ffd0a1"
          position={[-2.5, 4.5, -4]}
          rotation-x={Math.PI / 2.5}
          scale={[5, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#3a1c12"
          position={[0, -4.5, 0]}
          rotation-x={-Math.PI / 2}
          scale={[12, 12, 1]}
        />
      </Environment>
    </>
  )
}
