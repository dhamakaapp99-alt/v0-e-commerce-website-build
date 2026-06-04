"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const slides = [
  {
    title: "Tijara, Alwar",
    description: "Mayra Collection Branch",
    image: "/new-mayra-tijara.png",
  },
  {
    title: "Nuh",
    description: "Mayra Collection Branch",
    image: "/mayra-nuh.jpeg",
  },
  {
    title: "Punhana",
    description: "Mayra Collection Branch",
    image: "/mayra-punhana.jpeg",
  },
];

export default function StoreCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="w-full">
      {/* Heading */}
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-5xl font-bold text-[#0A1833]">
          Visit Our Stores
        </h2>
        <p className="text-gray-600 mt-3 text-sm md:text-lg">
          Experience our collection in person at our branches
        </p>
      </div>

      {/* Carousel */}
      <div className="relative overflow-hidden rounded-3xl shadow-2xl">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{
            transform: `translateX(-${activeIndex * 100}%)`,
          }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              className="relative min-w-full h-[450px] sm:h-[550px] md:h-[650px] lg:h-[750px]"
            >
              {/* Image */}
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover object-center"
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

              {/* Content */}
              <div className="absolute bottom-8 md:bottom-12 left-6 md:left-12 z-10 text-white">
                <p className="uppercase tracking-[5px] text-xs md:text-sm text-white/80 mb-3">
                  Visit Our Store
                </p>

                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold">
                  {slide.title}
                </h2>

                <p className="mt-3 text-sm md:text-lg text-white/90">
                  {slide.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-3 mt-6">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`rounded-full transition-all duration-300 ${
              activeIndex === index
                ? "w-8 h-3 bg-[#00786f]"
                : "w-3 h-3 bg-gray-300"
            }`}
          />
        ))}
      </div>
    </section>
  );
}