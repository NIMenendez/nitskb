import { FC } from 'react';
import { Content } from '@prismicio/client';
import { PrismicRichText, SliceComponentProps } from '@prismicio/react';
import { PrismicNextImage } from '@prismicio/next';
import { Bounded } from '@/src/components/Bounded';
import { clsx } from 'clsx';
import { FadeIn } from '@/src/components/FadeIn';

/**
 * Props for `BentoBox`.
 */
export type BentoBoxProps = SliceComponentProps<Content.BentoBoxSlice>;

/**
 * Component for "BentoBox" Slices.
 */
const BentoBox: FC<BentoBoxProps> = ({ slice }) => {
  return (
    <Bounded data-slice-type={slice.slice_type} data-slice-variation={slice.variation}>
      <FadeIn>
        <PrismicRichText
          field={slice.primary.heading}
          components={{
            heading2: ({ children }) => (
              <h2
                id="features"
                className="font-bold-slanted mb-8 scroll-pt-6 text-6xl uppercase md:text-8xl"
              >
                {children}
              </h2>
            ),
          }}
        />
      </FadeIn>
      <FadeIn targetChildren className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {slice.primary.items.map((item, index) => (
          <BentoBoxItem key={index} item={item} />
        ))}
      </FadeIn>
    </Bounded>
  );
};

export default BentoBox;

type BentoBoxItemProps = {
  item: Content.BentoBoxSliceDefaultPrimaryItemsItem;
};

function BentoBoxItem({ item }: BentoBoxItemProps) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-3xl',
        item.size === 'small' && 'md:col-span-2',
        item.size === 'large' && 'md:col-span-4',
        item.size === 'medium' && 'md:col-span-3',
      )}
    >
      <PrismicNextImage
        field={item.image}
        className="h-full w-full object-cover"
        quality={96}
        width={700}
      />

      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-black"></div>

      <div className="absolute bottom-0 left-0 max-w-xl p-6 text-xl text-balance text-white">
        <PrismicRichText field={item.text} />
      </div>
    </div>
  );
}
