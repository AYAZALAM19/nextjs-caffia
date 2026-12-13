import BannerSlider from "@/components/landing/BannerSlider";
import { getBanners } from "@/lib/api/banners";
import TrustBar from "@/components/landing/TrustBar";
import FlavourCards from "@/components/landing/FlavourCards";
import BulkOrders from "@/components/landing/BulkOrders";
import BlogRecipes from "@/components/landing/BlogRecipes";
import HomeFaq from "@/components/landing/HomeFaq";
import BestOptions from "@/components/landing/BestOption";
import PremiumCollection from "@/components/landing/PremiumCollection";
import AboutCaffia from "@/components/landing/AboutCaffia";
import Qualities from "@/components/landing/Qualities";
import AboutProduct from "@/components/landing/AboutProduct";
import Newsletter from "@/components/Newsletter";
import { site } from "@/lib/site";

export const metadata = {
  description: site.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  // Admin-managed banners, in admin-defined order. Renders nothing when there are none.
  const banners = await getBanners("home");

  return (
    <>
      {/* The page's single h1. The visible hero was replaced by the banner slider; keep this for SEO. */}
      <h1 className="sr-only">Premium instant coffee, cafe-style at home.</h1>
      <BannerSlider banners={banners} />
      <TrustBar />
      {/* <BestOptions /> */}
      <PremiumCollection />
      <FlavourCards />
      <Qualities />
      <AboutProduct />
      <BulkOrders />
      <AboutCaffia />
      <BlogRecipes />
      <HomeFaq />
      <Newsletter />
    </>
  );
}
