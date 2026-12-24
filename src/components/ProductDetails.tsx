"use client"
import { ProductDetailsResponse, ProductVariant } from "@/lib/types/product";
import { IndianRupee, Truck } from "lucide-react";
import { useCartStore } from "@/lib/stores/cartStore";
import Image from '@/components/ui/AppImage';
import { useState } from "react";
import { introText } from "@/lib/product-jsonld";
import { galleryImages } from "@/lib/product-gallery";
import { variantImage } from "@/lib/variant-image";
import { useShippingFee } from "@/lib/use-shipping-fee";
import { toItem, trackEcommerce } from "@/lib/analytics/ga4";
import { useTrackOnce } from "@/lib/analytics/use-track-once";

interface ProductDetailsProps {
  productdetails: ProductDetailsResponse;
  /** Replaces the first phrases of the (marketplace style) description under the price */
  intro?: string;
}

export default function ProductDetail({ productdetails, intro }: ProductDetailsProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(productdetails.variants[0]);
  const [quantity, setQuantity] = useState(1);
  const defaultImage =
    productdetails.imageUrl ||
    (productdetails.images && productdetails.images[0]) ||
    "/assets/images/products/product-1.webp";
  const [mainImage, setMainImage] = useState<string>(
    variantImage(productdetails.variants[0], defaultImage)
  );
  const gallery = galleryImages(defaultImage, productdetails.images);
  const shippingFee = useShippingFee();

  const addItemToCart = useCartStore((state) => state.addItemToCart);

  useTrackOnce(productdetails.id, () => {
    const v = productdetails.variants[0];
    if (!v) return;
    trackEcommerce("view_item", [
      toItem({ variantId: v.id, sku: v.sku, name: productdetails.name, weightGrams: v.weightGrams, price: v.price, quantity: 1 }),
    ]);
  });

  return (
    <div className="lg:max-w-7xl mx-auto my-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* LEFT: Product Images */}
        <div className="flex flex-col-reverse lg:flex-row gap-3 lg:gap-4 lg:items-start">
          {gallery.length > 1 && (
            <div
              className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[30rem] p-1 -m-1 snap-x"
              role="list"
              aria-label={`${productdetails.name} photos`}
            >
              {gallery.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  role="listitem"
                  onClick={() => setMainImage(img)}
                  aria-label={`Show photo ${i + 1} of ${gallery.length}`}
                  aria-current={mainImage === img}
                  className={`shrink-0 snap-start overflow-hidden rounded-xl border bg-white h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 transition-all ${mainImage === img ? "border-caffia ring-2 ring-caffia/50" : "opacity-80 hover:opacity-100"}`}
                >
                  <Image
                    src={img}
                    alt={`${productdetails.name} instant coffee by Caffia – photo ${i + 1}`}
                    width={96}
                    height={96}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 w-full overflow-hidden rounded-3xl border bg-white shadow-md aspect-square lg:max-w-[32rem] mx-auto">
            <Image
              src={mainImage}
              width={800}
              height={800}
              priority
              className="h-full w-full object-contain"
              alt={`${productdetails.name} instant coffee by Caffia Coffee`}
            />
          </div>
        </div>

        {/* RIGHT: Product Details */}
        <div className=" lg:space-y-4 w-full space-y-3">
          <h1 className="font-bold text-2xl lg:text-4xl leading-tight text-gray-900">
            {productdetails.h1 || productdetails.name}
          </h1>
          
          <div className="bg-red-50 flex items-center gap-3 rounded-md px-3 py-2 w-fit">
            <div className="text-sm italic text-caffia capitalize">
              {productdetails.category}
            </div>
          </div>

          {/* Price */}
          <div className="flex gap-6 items-center">
            <p className="text-3xl text-caffia font-bold flex items-center gap-1">
              <IndianRupee size={18} />
              {selectedVariant?.price || productdetails.price}
            </p>
          </div>

          {/* Description */}
          <p className="text-gray-700 font-semibold leading-relaxed pb-3 border-b border-gray-300">
            {intro || introText(productdetails.description)}
          </p>

          {/* Variants Selector */}
          {productdetails.variants.length > 0 && (
            <div className="w-full">
              <div className="flex justify-between items-center mb-3">
                <p className="text-sm font-bold text-gray-800 uppercase tracking-wide">
                  Select Weight
                </p>
                <p className="text-sm text-caffia/80 font-medium">
                  {selectedVariant.weightGrams}g
                </p>
              </div>
              <div className="flex gap-3">
                {productdetails.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      // Show this pack's own bottle photo if it has one, else the product image
                      setMainImage(variantImage(v, defaultImage));
                    }}
                    className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium cursor-pointer transition
                      ${selectedVariant.id === v.id
                        ? "border-red-300 text-white bg-caffia shadow-sm"
                        : "border-gray-200 text-caffia bg-white hover:border-gray-300"
                      }`}
                  >
                    {v.weightGrams}g
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity and Add to Cart Button */}
          <div className="flex gap-4 items-center pt-4">
            <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden h-12">
              <button
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="px-4 hover:bg-gray-100 transition-colors h-full border-r"
              >
                -
              </button>
              <span className="w-12 text-center font-bold">{quantity}</span>
              <button
                onClick={() => setQuantity(q => q + 1)}
                className="px-4 hover:bg-gray-100 transition-colors h-full border-l"
              >
                +
              </button>
            </div>
            <button
              className="bg-caffia flex-1 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-lg hover:scale-[1.01] transition-all h-12 flex items-center justify-center"
              onClick={() => {
                // Works without login: the cart is kept in this browser and merged at login
                addItemToCart({
                  variantId: selectedVariant.id,
                  quantity: quantity,
                  snapshot: {
                    name: productdetails.name,
                    slug: productdetails.slug,
                    category: productdetails.category,
                    imageUrl: defaultImage,
                    weightGrams: selectedVariant.weightGrams,
                    price: selectedVariant.price,
                    sku: selectedVariant.sku,
                  },
                });
              }}
            >
              Add To Cart
            </button>
          </div>

          {/*  */}

          <div className="flex items-center justify-between lg:justify-start lg:gap-10 text-gray-600 py-4 text-xs lg:text-sm border-t mt-4">
            {/* Free shipping */}
            <div className="flex items-center gap-1 lg:gap-2 whitespace-nowrap">
              <Truck className="h-8 w-h-8 text-white fill-Greytext" />
              <span>Delivery across India · Shipping ₹{shippingFee}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
