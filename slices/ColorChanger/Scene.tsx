import { useMemo, useRef, useState } from 'react';
import { KEYCAP_TEXTURES } from '.';
import { Keyboard } from '../../src/components/Keyboard';
import { Stage, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

type SceneProps = {
  selectedTextureId: string;
  onAnimationComplete: () => void;
};

export function Scene({ selectedTextureId, onAnimationComplete }: SceneProps) {
  const keyboardRef = useRef<THREE.Group>(null);
  const texturePaths = KEYCAP_TEXTURES.map((texture) => texture.path);
  const textures = useTexture(texturePaths);
  const [currentTextureId, setCurrentTextureId] = useState(selectedTextureId);

  const currentKnobColor = KEYCAP_TEXTURES.find((tex) => tex.id === selectedTextureId)?.knobColor;
  const [currentKnob, setCurrentKnob] = useState(currentKnobColor);

  useGSAP(() => {
    //Animate keyboard changes

    if (!keyboardRef.current || currentTextureId === selectedTextureId) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const keyboard = keyboardRef.current;
      if (!keyboard) return;

      const tl = gsap.timeline({
        onComplete: () => {
          onAnimationComplete();
        },
      });
      tl.to(keyboard.position, {
        y: 0.3,
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => {
          setCurrentTextureId(selectedTextureId);
          setCurrentKnob(KEYCAP_TEXTURES.find((tex) => tex.id === selectedTextureId)?.knobColor);
        },
      });
      tl.to(keyboard.position, {
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
      });
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
      setCurrentTextureId(selectedTextureId);
      setCurrentKnob(KEYCAP_TEXTURES.find((tex) => tex.id === selectedTextureId)?.knobColor);
      onAnimationComplete();
    });

    return () => {
      mm.revert();
    };
  }, [selectedTextureId, onAnimationComplete]);

  const materials = useMemo(() => {
    const materialMap: { [key: string]: THREE.MeshStandardMaterial } = {};

    KEYCAP_TEXTURES.forEach((textureConfig, index) => {
      const texture = Array.isArray(textures) ? textures[index] : textures;

      if (texture) {
        texture.flipY = false;
        texture.colorSpace = THREE.SRGBColorSpace;
        materialMap[textureConfig.id] = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.7,
        });
      }
    });
    return materialMap;
  }, [textures]);

  return (
    <Stage environment={'city'} intensity={0.05} shadows="contact">
      <group ref={keyboardRef}>
        <Keyboard keycapMaterial={materials[currentTextureId]} knobColor={currentKnob} />
      </group>
    </Stage>
  );
}
