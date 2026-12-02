import Hero from "@/components/landing/Hero";
import BannerSlider from "@/components/landing/BannerSlider";
import { getBanners } from "@/lib/api/banners";
import TrustBar from "@/components/landing/TrustBar";
import BestOptions from "@/components/landing/BestOption";
import PremiumCollection from "@/components/landing/PremiumCollection";
import AboutCaffia from "@/components/landing/AboutCaffia";
import Qualities from "@/components/landing/Qualities";
import AboutProduct from "@/components/landing/AboutProduct";
import Newsletter from "@/components/Newsletter";

export const metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  // Admin-managed banners, in admin-defined order. Renders nothing when there are none.
  const banners = await getBanners("home");

  return (
    <>
      <BannerSlider banners={banners} />
      <Hero />
      <TrustBar />
      {/* <BestOptions /> */}
      <PremiumCollection />
      <AboutCaffia />
      <Qualities />
      <AboutProduct />
      <Newsletter />
    </>
  );
}
