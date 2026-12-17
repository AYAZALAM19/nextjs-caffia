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
      <BannerSlider banners={banners} />
      {/* The page's single h1, shown under the banner (the banner pictures carry their own text). */}
      <section className="page-container pt-10 text-center md:pt-14">
        <h1 className="mx-auto max-w-3xl font-heading text-3xl leading-tight text-espresso md:text-4xl lg:text-5xl">
          Premium instant coffee, cafe-style at home.
        </h1>
      </section>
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
