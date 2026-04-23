"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Quote,
  ShieldCheck,
  Package,
} from "lucide-react";
import type { Tables } from "@bridgr/types";
import type { UserRole } from "@bridgr/types";
import { InteractionBar } from "./interaction-bar";

type Product = Tables<"products">;

interface BrandInfo {
  company_name: string;
  founder_name: string | null;
  founder_bio: string | null;
  logo_url: string | null;
}

interface ProductProfileProps {
  product: Product;
  brand: BrandInfo | null;
  userRole: UserRole | null;
  isOwner: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  initialCounts: {
    likes: number;
    comments: number;
    buyIntents: number;
    promoteIntents: number;
  };
  initialUserHasLiked: boolean;
}

export function ProductProfile({
  product,
  brand,
  userRole,
  isOwner,
  isAuthenticated,
  userId,
  initialCounts,
  initialUserHasLiked,
}: ProductProfileProps) {
  const priceGbp = (product.retail_price_pence / 100).toFixed(2);
  const channelLinks = Array.isArray(product.channel_links)
    ? (product.channel_links as string[])
    : [];

  return (
    <div className="relative min-h-screen bg-bg-base">
      {/* Image carousel */}
      <ImageCarousel images={product.hero_images ?? []} name={product.name} />

      {/* Content */}
      <div className="relative mx-auto max-w-3xl px-6 py-10 lg:pr-24">
        {/* Category and cert badges */}
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-bg-card px-3 py-1 text-xs font-medium text-text-secondary">
            {product.category}
          </span>
          {product.subcategory && (
            <span className="rounded-full bg-bg-card px-3 py-1 text-xs font-medium text-text-secondary">
              {product.subcategory}
            </span>
          )}
          {product.certifications?.map((cert) => (
            <span
              key={cert}
              className="flex items-center gap-1 rounded-full bg-bg-card px-3 py-1 text-xs font-medium text-success-green"
            >
              <ShieldCheck className="h-3 w-3" />
              {cert}
            </span>
          ))}
        </div>

        {/* Product title */}
        <h1 className="font-serif text-3xl font-bold leading-tight text-text-primary md:text-4xl">
          {product.name}
        </h1>

        {/* Tagline */}
        {product.tagline && (
          <p className="mt-3 text-lg text-text-secondary">{product.tagline}</p>
        )}

        {/* Price row */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="font-mono text-2xl font-bold text-amber-gold">
            £{priceGbp}
          </span>

          {/* Commission pill: only for creators */}
          {userRole === "creator" && (
            <span className="rounded-full bg-creator-green/15 px-3 py-1 text-xs font-semibold text-creator-green">
              {product.commission_rate_pct}% commission
            </span>
          )}

          {product.buy_link && (
            <a
              href={product.buy_link}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-2 rounded-[var(--form-radius)] bg-brand-red px-6 py-2.5 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90"
            >
              Buy now
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        {/* Selling points */}
        {product.selling_points && product.selling_points.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold text-text-primary">
              Key selling points
            </h2>
            <div className="grid gap-3">
              {product.selling_points
                .filter(Boolean)
                .map((point, i) => (
                  <div
                    key={i}
                    className="flex gap-4 rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4"
                  >
                    <span className="font-mono text-sm font-bold text-amber-gold">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm text-text-secondary">{point}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Description */}
        {product.description && (
          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold text-text-primary">
              About this product
            </h2>
            <div className="prose-sm text-text-secondary leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </section>
        )}

        {/* Target audience grid */}
        {(product.target_age_min ||
          product.target_age_max ||
          product.target_gender) && (
          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold text-text-primary">
              Who is this for
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {(product.target_age_min || product.target_age_max) && (
                <div className="rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4">
                  <p className="text-xs uppercase tracking-wider text-text-muted">
                    Age range
                  </p>
                  <p className="mt-1 font-mono text-lg text-text-primary">
                    {product.target_age_min ?? "?"} &ndash;{" "}
                    {product.target_age_max ?? "?"}
                  </p>
                </div>
              )}
              {product.target_gender && (
                <div className="rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4">
                  <p className="text-xs uppercase tracking-wider text-text-muted">
                    Gender
                  </p>
                  <p className="mt-1 text-lg text-text-primary">
                    {product.target_gender}
                  </p>
                </div>
              )}
              {product.skin_concerns && product.skin_concerns.length > 0 && (
                <div className="rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4">
                  <p className="text-xs uppercase tracking-wider text-text-muted">
                    Skin concerns
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {product.skin_concerns.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-bg-panel px-2 py-0.5 text-xs text-text-secondary"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Founder quote */}
        {brand?.founder_name && brand?.founder_bio && (
          <section className="mt-10">
            <div className="relative rounded-xl border border-[var(--form-border-color)] bg-bg-card p-6">
              <Quote className="absolute top-4 right-4 h-8 w-8 text-text-muted/30" />
              <p className="italic text-text-secondary leading-relaxed">
                &ldquo;{brand.founder_bio}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3">
                {brand.logo_url && (
                  <Image
                    src={brand.logo_url}
                    alt={brand.company_name}
                    width={32}
                    height={32}
                    className="rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {brand.founder_name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {brand.company_name}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Where to buy */}
        {channelLinks.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-serif text-xl font-bold text-text-primary">
              Where to buy
            </h2>
            <div className="grid gap-2">
              {channelLinks.filter(Boolean).map((link, i) => (
                <a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[var(--form-border-color)] bg-bg-card p-4 text-sm text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary"
                >
                  <Package className="h-4 w-4 text-text-muted" />
                  <span className="flex-1 truncate">{link}</span>
                  <ExternalLink className="h-4 w-4 text-text-muted" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Spacer for bottom of page */}
        <div className="h-20" />
      </div>

      {/* Interaction bar */}
      <InteractionBar
        productId={product.id}
        buyLink={product.buy_link}
        userRole={userRole}
        isAuthenticated={isAuthenticated}
        isOwner={isOwner}
        userId={userId}
        initialCounts={initialCounts}
        initialUserHasLiked={initialUserHasLiked}
      />
    </div>
  );
}

/* ─── Image Carousel ─── */

function ImageCarousel({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [current, setCurrent] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasImages = images.length > 0;

  const startAutoAdvance = useCallback(() => {
    if (images.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 5000);
  }, [images.length]);

  const stopAutoAdvance = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoAdvance();
    return stopAutoAdvance;
  }, [startAutoAdvance, stopAutoAdvance]);

  const go = useCallback(
    (dir: -1 | 1) => {
      stopAutoAdvance();
      setCurrent(
        (prev) => (prev + dir + images.length) % images.length
      );
      startAutoAdvance();
    },
    [images.length, stopAutoAdvance, startAutoAdvance]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [go]);

  if (!hasImages) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center bg-bg-panel">
        <div className="text-center">
          <Package className="mx-auto h-16 w-16 text-text-muted" />
          <p className="mt-3 text-sm text-text-muted">
            No product images yet
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative h-[60vh] w-full overflow-hidden bg-bg-panel">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0"
        >
          <Image
            src={images[current]}
            alt={`${name} image ${current + 1}`}
            fill
            className="object-cover"
            priority={current === 0}
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-base/60 to-transparent" />

      {/* Prev / Next */}
      {images.length > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute top-1/2 left-4 z-10 -translate-y-1/2 rounded-full bg-bg-base/60 p-2 text-text-primary opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(1)}
            className="absolute top-1/2 right-4 z-10 -translate-y-1/2 rounded-full bg-bg-base/60 p-2 text-text-primary opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                stopAutoAdvance();
                setCurrent(i);
                startAutoAdvance();
              }}
              className={`h-2 w-2 rounded-full transition-all ${
                i === current
                  ? "w-6 bg-text-primary"
                  : "bg-text-primary/40"
              }`}
              aria-label={`Go to image ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
