import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, User } from "lucide-react";
import { formatINR } from "@/data/products";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

const COLOR_KEYWORD_MAP = [
  [/maroon|crimson|burgundy|ruby|wine/i, "#7A1C24"],
  [/emerald|peacock green|green|olive|sage/i, "#1D6A42"],
  [/navy|indigo|midnight/i, "#1E2F5C"],
  [/blue|sapphire|teal/i, "#1D568F"],
  [/plum|purple|violet|magenta/i, "#6D286B"],
  [/pink|rose|rani|coral/i, "#C22568"],
  [/mustard|turmeric|saffron|yellow|gold/i, "#D49B27"],
  [/ivory|cream|off-white|pearl|white|kasavu/i, "#EAE0CC"],
  [/silver|grey|gray/i, "#9CA3AF"],
  [/black|charcoal|obsidian/i, "#1E1B18"],
];

function resolveSwatchHex(name = "", explicitCode = null) {
  if (explicitCode && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(String(explicitCode).trim())) {
    return String(explicitCode).trim();
  }
  const match = COLOR_KEYWORD_MAP.find(([regex]) => regex.test(String(name)));
  return match ? match[1] : "#B87D14";
}

export function ProductCard({ product, imageAspect = "aspect-[9/10]" }) {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const pId = product?.id || product?._id;
  const wished = wishlist.includes(pId);
  const discount =
    product?.mrp && Number(product.mrp) > Number(product.price)
      ? Math.round((1 - product.price / product.mrp) * 100)
      : 0;

  const displayImage =
    product?.image ||
    (Array.isArray(product?.gallery) && product.gallery[0]) ||
    (Array.isArray(product?.images) && product.images[0]) ||
    (Array.isArray(product?.colors) && product.colors[0]?.images && product.colors[0].images[0]) ||
    '';
  const drapeImage = product?.drapeImage ? String(product.drapeImage).trim() : '';

  const colorsList = React.useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.colors) && product.colors.length > 0) {
      return product.colors.map((c) => {
        const name = c.name || c.code || '';
        return {
          name,
          code: resolveSwatchHex(name, c.code),
        };
      });
    }
    if (product.color && typeof product.color === 'string') {
      return product.color
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((col) => ({
          name: col,
          code: resolveSwatchHex(col, col.startsWith('#') ? col : null),
        }));
    }
    return [];
  }, [product]);

  const handleCardClick = (e) => {
    if (e.target.closest("button, a")) return;
    navigate(`/product/${pId}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E6D5B8]/80 bg-white transition-all duration-300 hover:border-[#B87D14]/70 hover:shadow-[0_14px_34px_-14px_rgba(184,125,20,0.22)] cursor-pointer"
    >
      {/* Product Image Stage */}
      <div className={`relative w-full shrink-0 ${imageAspect} overflow-hidden bg-[#FAF7F2]`}>
        <Link to={`/product/${pId}`} className="absolute inset-0 block">
          <img
            src={displayImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-[1.04]"
          />

          {(discount > 0 || product.isNew) && (
            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
              {discount > 0 && (
                <span className="rounded-full bg-[#C89B49] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white shadow-xs">
                  {discount}% OFF
                </span>
              )}
              {product.isNew && (
                <span className="rounded-full bg-[#C89B49] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white shadow-xs">
                  NEW
                </span>
              )}
            </div>
          )}

          {!product.inStock && (
            <span className={theme.badges.outOfStock}>Out of Stock</span>
          )}
        </Link>

        {/* Top-right Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(pId);
          }}
          aria-label="Add to wishlist"
          className="group/wish absolute top-3 right-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-[#E6D5B8]/70 bg-white/90 shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-[#C89B49] hover:bg-[#C89B49] hover:text-white hover:scale-105 cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${wished
              ? "fill-[#C89B49] text-[#C89B49] group-hover/wish:fill-white group-hover/wish:text-white"
              : "text-[#12100D] group-hover/wish:text-white"
              }`}
          />
        </button>

        {/* Bottom-right Sample Doll Try-On Icon (when drapeImage is set) */}
        {drapeImage && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate(`/?drape=${encodeURIComponent(pId)}#hover-to-wear`);
            }}
            title="View on sample model"
            aria-label="View on sample model"
            className={`absolute ${product.inStock ? "bottom-3" : "bottom-9"
              } right-3 z-10 grid h-8 w-8 place-items-center rounded-full border border-[#E6D5B8]/80 bg-white/95 text-[#12100D] shadow-xs backdrop-blur-xs transition-all duration-200 hover:border-[#C89B49] hover:bg-[#C89B49] hover:text-white hover:scale-105 cursor-pointer`}
          >
            <User className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Clean Split Left/Right Info Area */}
      <div className="flex flex-1 flex-col p-3 bg-white">
        <div className="mt-auto flex items-stretch justify-between gap-3 mb-2.5">
          {/* Left: Fabric Badge, Title & Amount */}
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="space-y-1.5">
              <span className="inline-block max-w-full truncate rounded-full border border-[#E6D5B8]/80 bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8B5E0B]">
                {product.fabric || product.category}
              </span>
              <Link
                to={`/product/${pId}`}
                title={product.name}
                className="block font-display text-[17px] sm:text-[18px] leading-snug font-semibold text-[#12100D] line-clamp-1"
              >
                {product.name}
              </Link>
            </div>

            <div className="flex items-baseline gap-1.5 pt-1.5">
              <span className="text-[17px] font-bold tracking-tight text-[#12100D]">
                {formatINR(product.price)}
              </span>
              {product.mrp && Number(product.mrp) > Number(product.price) && (
                <span className="text-[11px] text-[#6E5D47] line-through">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
          </div>

          {/* Right: Sharp Rating Pill & Color Swatches Pill */}
          <div className="flex shrink-0 flex-col items-end justify-between text-right">
            {Number(product.rating) > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px]">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 fill-[#E5A922]"
                >
                  <polygon points="12 1.5 15.1 8.3 22.5 9.2 17 14.3 18.5 21.6 12 18 5.5 21.6 7 14.3 1.5 9.2 8.9 8.3 12 1.5" />
                </svg>
                <span className="font-semibold text-[#12100D]">{product.rating}</span>
              </span>
            ) : (
              <span />
            )}

            {colorsList.length > 0 && (
              <div className="pt-1.5">
                <div className="inline-flex items-center gap-1 rounded-full border border-[#E6D5B8]/80 bg-[#FAF7F2] p-1">
                  {colorsList.slice(0, 4).map((c, i) => (
                    <span
                      key={i}
                      title={c.name}
                      className="h-3 w-3 rounded-full ring-1 ring-[#C89B49]/60 shadow-2xs shrink-0"
                      style={{ backgroundColor: c.code || '#B87D14' }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(pId);
            }}
            disabled={!product.inStock}
            className="group/btn relative flex h-9 w-full items-center overflow-hidden rounded-full border border-[#B87D14]/60 bg-gradient-to-r from-[#FAF7F2] via-[#ECD7AC] to-[#C89B49] px-3.5 font-body text-[13px] font-semibold tracking-[0.04em] text-[#4D3004] shadow-xs transition-all duration-300 hover:border-[#8B5E0B] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#C89B49] via-[#ECD7AC] to-[#FAF7F2] opacity-0 transition-opacity duration-500 ease-out group-hover/btn:opacity-100"
            />
            <span
              aria-hidden="true"
              className="grow-0 basis-0 transition-[flex-grow] duration-500 ease-out group-hover/btn:grow"
            />
            <ShoppingCart className="relative z-10 h-3.5 w-3.5 shrink-0 stroke-[2.1] text-[#6B4506]" />
            <span
              aria-hidden="true"
              className="grow basis-1.5 shrink-0 transition-[flex-grow] duration-500 ease-out group-hover/btn:grow-0"
            />
            <span className="relative z-10 shrink-0 font-semibold leading-none">
              {product.inStock ? "Add to Cart" : "Out of Stock"}
            </span>
            <span
              aria-hidden="true"
              className="grow basis-5 shrink-0 transition-[flex-basis,flex-grow] duration-500 ease-out group-hover/btn:basis-0"
            />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
