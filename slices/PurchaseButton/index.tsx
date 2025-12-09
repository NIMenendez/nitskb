'use client';

import { FC, useRef, useState } from 'react';
import { Content } from '@prismicio/client';
import { SliceComponentProps, PrismicRichText } from '@prismicio/react';
import { Bounded } from '@/src/components/Bounded';
import { FadeIn } from '@/src/components/FadeIn';
import clsx from 'clsx';
import { LuChevronRight, LuLoader } from 'react-icons/lu';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { initMercadoPago } from '@mercadopago/sdk-react';

gsap.registerPlugin(useGSAP);

initMercadoPago(process.env.NEXT_PUBLIC_MP_PUBLIC_KEY || '');

/**
 * Props for `PurchaseButton`.
 */
export type PurchaseButtonProps = SliceComponentProps<Content.PurchaseButtonSlice>;

/**
 * Component for "PurchaseButton" Slices.
 */
const PurchaseButton: FC<PurchaseButtonProps> = ({ slice }) => {
  // Logica de boton custom, por ahora usamos el Wallet de MercadoPago

  const buttonRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isPressed, setIsPressed] = useState(false);

  const handlePurchaseClick = async () => {
    setIsPressed(true);

    // redirect to this link
    window.location.href =
      'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=3052677706-f599aacc-b926-47cf-9299-022229f1bc92';

    // Simulate a purchase process with a timeout
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsPressed(false);
  };

  useGSAP(() => {
    if (!buttonRef.current || !textRef.current) return;

    const handleMouseMove = (event: MouseEvent) => {
      if (!buttonRef.current || !textRef.current) return;
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const mouseX = event.clientX - buttonRect.left;
      const buttonWidth = buttonRect.width;

      const normalizedX = Math.max(0, Math.min(1, mouseX / buttonWidth));

      const newWdth = 120 - normalizedX * 70;
      // 120 is thinner 50 is wider
      const newWght = 700 - normalizedX * 300;
      // 1000 is bolder 700 is thinner

      gsap.to(textRef.current, {
        '--wdth': newWdth,
        '--wght': newWght,
        duration: 0.3,
        ease: 'power2.out',
      });
    };
    const handleMouseLeave = () => {
      if (!textRef.current) return;
      gsap.to(textRef.current, {
        '--wdth': 85,
        '--wght': 850,
        duration: 0.5,
        ease: 'elastic.out(1, 0.4)',
      });
    };

    buttonRef.current?.addEventListener('mousemove', handleMouseMove);
    buttonRef.current?.addEventListener('mouseleave', handleMouseLeave);

    gsap.set(textRef.current, { '--wdth': 85, '--wght': 850 });

    return () => {
      buttonRef.current?.removeEventListener('mousemove', handleMouseMove);
      buttonRef.current?.removeEventListener('mouseleave', handleMouseLeave);
    };
  });

  return (
    <Bounded
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="mx-auto flex flex-col items-center justify-center text-center"
    >
      <FadeIn className="max-w-7xl space-y-6" targetChildren>
        <p className="mb-6 text-xl font-medium text-gray-700 md:text-2xl">
          {slice.primary.eyebrow}
        </p>
        <PrismicRichText
          field={slice.primary.heading}
          components={{
            heading2: ({ children }) => {
              return (
                <h2
                  id="buy-button"
                  className="font-bold-slanted mb-8 scroll-pt-6 text-5xl text-gray-900 uppercase md:text-7xl lg:text-8xl"
                >
                  {children}
                </h2>
              );
            },
          }}
        />
        {/* TODO: ver si se puede customizar el boton de MercadoPago */}
        <button
          ref={buttonRef}
          onClick={handlePurchaseClick}
          disabled={isPressed}
          type="button"
          className={clsx(
            'group relative w-full max-w-4xl overflow-hidden rounded-full border-4 border-gray-900 bg-linear-to-r/oklch from-sky-300 to-sky-600 px-3 py-3 ease-out focus:ring-12 focus:ring-sky-500/50 focus:outline-none motion-safe:transition-all motion-safe:duration-300 md:border-6 md:px-10 md:py-8',
            'hover:scale-105 hover:shadow-2xl hover:shadow-sky-500/40',
            'active:scale-95',
            isPressed ? 'scale-95 cursor-not-allowed opacity-80' : 'cursor-pointer',
          )}
        >
          <div className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent ease-out group-hover:translate-x-full motion-safe:transition-transform motion-safe:duration-1000" />
          <div className="relative z-10 flex items-center justify-center gap-3 md:gap-4">
            <span
              ref={textRef}
              style={{ '--wdth': 85, '--wght': 850 } as React.CSSProperties}
              className="font-black-slanted text-xl tracking-wide text-gray-900 uppercase group-hover:-translate-y-1 motion-safe:transition-transform motion-safe:duration-300 md:text-3xl lg:text-4xl"
            >
              {isPressed ? (
                <span className="flex items-center gap-2 md:gap-3">
                  <LuLoader className="size-6 animate-spin text-gray-900 md:size-8" /> Cargando...
                </span>
              ) : (
                slice.primary.button_text
              )}
            </span>

            {!isPressed && (
              <div className="hidden group-hover:translate-x-2 group-hover:scale-125 motion-safe:transition-all motion-safe:duration-300 md:block">
                <LuChevronRight className="size-6 text-gray-900 md:size-8" />
              </div>
            )}
          </div>
        </button>

        <div className="mt-12 space-y-3 text-base text-gray-600 md:text-lg">
          <PrismicRichText field={slice.primary.body} />
          <small className="text-gray-500">
            ESTO ES UNA WEB DE DEMOSTRACION DE INTEGRACION, NO COMPRAR
          </small>
        </div>
      </FadeIn>
    </Bounded>
  );
};

export default PurchaseButton;
