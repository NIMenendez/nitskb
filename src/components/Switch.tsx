import * as THREE from 'three';
import React, { useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { GLTF } from 'three-stdlib';
import { ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';

export const SOUND_MAP = {
  red: ['/sounds/red-1.mp3', '/sounds/red-2.mp3', '/sounds/red-3.mp3'],
  blue: ['/sounds/blue-1.mp3', '/sounds/blue-2.mp3', '/sounds/blue-3.mp3'],
  brown: ['/sounds/brown-1.mp3', '/sounds/brown-2.mp3', '/sounds/brown-3.mp3'],
  black: ['/sounds/black-1.mp3', '/sounds/black-2.mp3', '/sounds/black-3.mp3'],
};

// Type definitions
type GLTFResult = GLTF & {
  nodes: {
    Single_Switch_Mesh_1: THREE.Mesh;
    Single_Switch_Mesh_2: THREE.Mesh;
    Single_Switch_Mesh_3: THREE.Mesh;
    Single_Switch_Mesh_4: THREE.Mesh;
  };
  materials: Record<string, unknown>;
};

type SwitchProps = React.ComponentProps<'group'> & {
  color: 'red' | 'blue' | 'brown' | 'black';
  hexColor: string;
};

export function Switch({ color, hexColor, ...restProps }: SwitchProps) {
  const { nodes } = useGLTF('/switch.gltf') as unknown as GLTFResult;

  const audio = useRef<HTMLAudioElement>(null);
  const audioTimeout = useRef<ReturnType<typeof setTimeout>>(null);
  const allAudio = useRef(
    SOUND_MAP[color].map((url) => {
      const audioEl = new Audio(url);
      audioEl.volume = 0.5;
      return audioEl;
    }),
  );

  const switchGroupRef = useRef<THREE.Group>(null);
  const stemRef = useRef<THREE.Mesh>(null);
  const isPressedRef = useRef(false);

  // Handle press animation
  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();

    if (!stemRef.current || !switchGroupRef.current || isPressedRef.current) return;
    isPressedRef.current = true;

    const stem = stemRef.current;
    const switchGroup = switchGroupRef.current;

    // Kill any ongoing animations before starting new ones to prevent conflicts
    gsap.killTweensOf(stem.position);
    gsap.killTweensOf(switchGroup.rotation);

    gsap.to(switchGroup.rotation, {
      x: Math.PI / 2 + 0.1,
      duration: 0.05,
      ease: 'power2.out',
    });

    gsap.to(stem.position, {
      z: 0.005,
      duration: 0.08,
      ease: 'power2.out',
    });

    // Play sound
    audio.current = gsap.utils.random(allAudio.current);
    audio.current.currentTime = 0;
    audio.current.play();
    audioTimeout.current = setTimeout(
      () => audio.current?.pause(),
      (audio.current.duration / 2) * 1000,
    );
  };

  const releaseSwitch = () => {
    if (!stemRef.current || !switchGroupRef.current || !isPressedRef.current) return;
    isPressedRef.current = false;

    const stem = stemRef.current;
    const switchGroup = switchGroupRef.current;

    gsap.to(switchGroup.rotation, {
      x: Math.PI / 2,
      duration: 1,
      ease: 'elastic.out(1, 0.3)',
    });

    gsap.to(stem.position, {
      z: 0,
      duration: 0.15,
      ease: 'elastic.out(1, 0.3)',
    });

    if (audioTimeout.current) clearTimeout(audioTimeout.current);
    audio.current?.play();
  };

  const handlePointerUp = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    releaseSwitch();
  };

  const handlePointerLeave = () => releaseSwitch();

  return (
    <group {...restProps}>
      {/* Creating a hitbox */}
      <mesh
        position={[0, 0.05, 0]}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = 'default')}
      >
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <group ref={switchGroupRef} scale={10} rotation={[Math.PI / 2, 0, 0]}>
        {/* Switch housing */}
        <mesh castShadow receiveShadow geometry={nodes.Single_Switch_Mesh_1.geometry}>
          <meshStandardMaterial color="#915956" roughness={0.7} />
        </mesh>

        {/* Gold contacts */}
        <mesh castShadow receiveShadow geometry={nodes.Single_Switch_Mesh_2.geometry}>
          <meshStandardMaterial color="#ffd700" roughness={0.1} metalness={1} />
        </mesh>

        {/* Colored stem */}
        <mesh ref={stemRef} castShadow receiveShadow geometry={nodes.Single_Switch_Mesh_3.geometry}>
          <meshStandardMaterial color={hexColor} roughness={0.7} />
        </mesh>

        {/* Switch base */}
        <mesh castShadow receiveShadow geometry={nodes.Single_Switch_Mesh_4.geometry}>
          <meshStandardMaterial transparent opacity={0.75} color="gray" roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

useGLTF.preload('/switch.gltf');
