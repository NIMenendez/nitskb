'use client';

import { FC } from 'react';
import { Content, isFilled } from '@prismicio/client';
import { PrismicRichText, SliceComponentProps } from '@prismicio/react';
import { Bounded } from '@/src/components/Bounded';
import { FadeIn } from '@/src/components/FadeIn';
import clsx from 'clsx';
import { Canvas } from '@react-three/fiber';
import { Switch } from '@/src/components/Switch';
import { Stage } from '@react-three/drei';
import { SOUND_MAP } from '@/src/components/Switch';
import gsap from 'gsap';
import { LuVolume2 } from 'react-icons/lu';

/**
 * Props for `SwitchPlayground`.
 */
export type SwitchPlaygroundProps = SliceComponentProps<Content.SwitchPlaygroundSlice>;

/**
 * Component for "SwitchPlayground" Slices.
 */
const SwitchPlayground: FC<SwitchPlaygroundProps> = ({ slice }) => {
  return (
    <Bounded
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="relative"
      innerClassName="flex flex-col justify-center"
    >
      <FadeIn>
        <PrismicRichText
          field={slice.primary.heading}
          components={{
            heading2: ({ children }) => {
              return (
                <h2
                  id="switch-playground"
                  className="font-bold-slanted md:text-8-xl scroll-pt-6 text-6xl uppercase"
                >
                  {children}
                </h2>
              );
            },
          }}
        />

        <div className="mb-6 max-w-4xl text-xl text-pretty">
          <PrismicRichText field={slice.primary.description} />
        </div>

        <FadeIn
          targetChildren={true}
          className="grid grid-cols-1 gap-4 overflow-hidden sm:grid-cols-2"
        >
          {slice.primary.switches.map((item) =>
            isFilled.contentRelationship(item.switch) ? (
              <SharedCanvas key={item.switch.id} color={item.switch} />
            ) : null,
          )}
        </FadeIn>
      </FadeIn>
    </Bounded>
  );
};

export default SwitchPlayground;

type SharedCanvasProps = {
  color: Content.SwitchPlaygroundSliceDefaultPrimarySwitchesItem['switch'];
};

const SharedCanvas = ({ color }: SharedCanvasProps) => {
  if (!isFilled.contentRelationship(color) || !color.data) return null;

  const colorName = color.uid as 'red' | 'blue' | 'brown' | 'black';
  const { color: hexColor, name } = color.data;

  const bgColor = {
    blue: 'bg-sky-950',
    red: 'bg-red-950',
    brown: 'bg-amber-950',
    black: 'bg-gray-900',
  }[colorName];

  const handleSound = () => {
    const selectedSound = gsap.utils.random(SOUND_MAP[colorName]);
    const audio = new Audio(selectedSound);
    audio.volume = 0.8;
    audio.play();
  };

  return (
    <div className="group relative min-h-96 overflow-hidden rounded-3xl select-none">
      {/* Text Button */}
      <button
        onClick={handleSound}
        className="font-bold-slanted focust:outline-none absolute bottom-0 left-0 z-10 flex items-center gap-3 rounded-tr-3xl p-6 text-4xl text-white uppercase focus:ring-2 focus:ring-white"
      >
        {name} <LuVolume2 />
      </button>
      {/* Canvas */}
      <Canvas
        camera={{
          position: [1.5, 2, 0],
          fov: 7,
        }}
      >
        <Stage environment="city" shadows="contact" intensity={0.1} adjustCamera>
          <Switch rotation={[0, Math.PI / 4, 0]} color={colorName} hexColor={hexColor || ''} />
        </Stage>
      </Canvas>
      <div
        className={clsx(
          'font-black-slanted absolute inset-0 -z-10 grid place-items-center text-8xl uppercase',
          bgColor || 'bg-gray-900',
        )}
      >
        <svg className="pointer-events-none h-auto w-full" viewBox="0 0 75 100">
          <text
            x="50%"
            y="50%"
            dominantBaseline="middle"
            textAnchor="middle"
            fontSize={18}
            className="font-black-slanted fill-white/30 mix-blend-overlay group-hover:fill-white motion-safe:transition-all motion-safe:duration-700"
          >
            {Array.from({ length: 8 }, (_, index) => (
              <tspan key={index} x={`${(index + 1) * 10}%`} dy={index === 0 ? -40 : 14}>
                {colorName}
                {colorName}
                {colorName}
              </tspan>
            ))}
          </text>
        </svg>
      </div>
    </div>
  );
};
