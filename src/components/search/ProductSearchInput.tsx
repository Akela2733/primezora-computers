"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type KeyboardEvent } from "react";

import type { Product } from "@/types/product";

export type SearchSuggestion = Pick<
  Product,
  "id" | "name" | "slug" | "brand" | "category" | "price"
>;

type ProductSearchInputProps = {
  products: SearchSuggestion[];
  placeholder: string;
  initialValue?: string;
  inputClassName: string;
  ariaLabel?: string;
  autoFocus?: boolean;
};

export function ProductSearchInput({
  products,
  placeholder,
  initialValue = "",
  inputClassName,
  ariaLabel = placeholder,
  autoFocus = false,
}: ProductSearchInputProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const suggestionsId = useId();
  const normalizedQuery = query.trim().toLowerCase();
  const searchTerms = normalizedQuery.split(/\s+/).filter(Boolean);
  const suggestions = normalizedQuery
    ? products
        .filter((product) => {
          const searchableText =
            `${product.name} ${product.brand} ${product.category} ${product.slug}`
              .toLowerCase();
          return searchTerms.every((term) => searchableText.includes(term));
        })
        .slice(0, 6)
    : [];
  const showSuggestions = isFocused && normalizedQuery.length > 0;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1
      );
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1
      );
    } else if (event.key === "Escape") {
      setIsFocused(false);
      setActiveIndex(-1);
    } else if (
      event.key === "Enter" &&
      activeIndex >= 0 &&
      suggestions[activeIndex]
    ) {
      event.preventDefault();
      router.push(`/products/${suggestions[activeIndex].slug}`);
      setIsFocused(false);
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <input
        type="search"
        name="q"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsFocused(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          window.setTimeout(() => setIsFocused(false), 120);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showSuggestions}
        aria-controls={suggestionsId}
        aria-activedescendant={
          activeIndex >= 0
            ? `${suggestionsId}-${suggestions[activeIndex]?.id}`
            : undefined
        }
        autoComplete="off"
        autoFocus={autoFocus}
        className={inputClassName}
      />

      {showSuggestions && (
        <div
          id={suggestionsId}
          role="listbox"
          aria-label="Matching products"
          className="absolute inset-x-0 top-[calc(100%+8px)] z-[70] overflow-hidden rounded-lg border border-orange-500/20 bg-[#090b0b] shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
        >
          {suggestions.length > 0 ? (
            suggestions.map((product, index) => (
              <Link
                key={product.id}
                id={`${suggestionsId}-${product.id}`}
                role="option"
                aria-selected={activeIndex === index}
                href={`/products/${product.slug}`}
                onClick={() => setIsFocused(false)}
                className={`flex items-center justify-between gap-3 border-b border-white/[0.06] px-3 py-3 last:border-0 ${
                  activeIndex === index
                    ? "bg-orange-500/10"
                    : "hover:bg-white/[0.04]"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-white/90">
                    {product.name}
                  </span>
                  <span className="mt-1 block truncate text-[10px] text-white/45">
                    {product.brand} · {product.category}
                  </span>
                </span>
                <span className="shrink-0 font-display text-[10px] font-semibold text-orange-400">
                  LKR {product.price.toLocaleString("en-LK")}
                </span>
              </Link>
            ))
          ) : (
            <p role="status" className="px-3 py-3 text-xs text-white/50">
              No matching products. Press Enter to search all products.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
