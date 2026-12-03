"use client";

import Image from "next/image";
import { useState } from "react";

type ProductGalleryProps = {
  images?: string[];
  image?: string;
  productName: string;
};

export default function ProductGallery({
  images = [],
  image,
  productName,
}: ProductGalleryProps) {
  const galleryImages =
    images.filter((value) => value.trim().length > 0).length > 0
      ? images.filter((value) => value.trim().length > 0)
      : image?.trim()
        ? [image]
        : [];

  const [activeIndex, setActiveIndex] = useState(0);

  const activeImage =
    galleryImages[activeIndex] ??
    galleryImages[0];

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div
        data-motion-reveal="gallery"
        className="product-gallery-frame relative aspect-square overflow-hidden border border-white/[0.07] bg-[#030505]"
      >
        {activeImage ? (
          <Image
            key={activeImage}
            src={activeImage}
            alt={productName}
            fill
            priority
            className="product-gallery-image object-contain p-8"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        ) : (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-white/40">
            No product image available
          </p>
        )}
      </div>

      {/* Thumbnails */}
      {galleryImages.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {galleryImages.map(
            (galleryImage, index) => (
              <button
                key={`${galleryImage}-${index}`}
                type="button"
                onClick={() =>
                  setActiveIndex(index)
                }
                className={`relative aspect-square overflow-hidden border bg-[#030505] transition ${
                  activeIndex === index
                    ? "border-amber-600"
                    : "border-white/[0.07] hover:border-white/20"
                }`}
                aria-label={`View image ${
                  index + 1
                }`}
              >
                <Image
                  src={galleryImage}
                  alt={`${productName} image ${
                    index + 1
                  }`}
                  fill
                  className="object-contain p-2"
                  sizes="100px"
                />
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}