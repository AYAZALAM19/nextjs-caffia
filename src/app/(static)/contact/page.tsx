import React from "react";
import { ChevronRight, SendHorizontal } from "lucide-react";
import HeroBanner from "../../../components/HeroBanner";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ContactInfo from "./components/ContactInfo";
import ContactForm from "./components/ContactForm";
import SectionHeading from "@/components/landing/SectionHeading";

export const metadata = {
  title: "Contact Us — Bulk Orders, Gifting & Queries",
  description:
    "Get in touch with Caffia for bulk orders, gifting or questions about our coffee. Call or WhatsApp +91 99875 93874, or email hellocaffia@gmail.com.",
  alternates: { canonical: "/contact" },
};

function Contact() {
  const orderType = [
    { id: "Bulk Order", value: "Bulk Order" },
    { id: "For Gift", value: "For Gift" },
    { id: "For Query", value: "For Query" },
    { id: "Personal Order", value: "Personal Order" },
  ];

  return (
    <>
      <div className="page-container pt-6">
        <Breadcrumb separator={<ChevronRight size={14} />} capitalizeLinks />
      </div>
      <HeroBanner
        title="Contact Caffia"
        img="/assets/images/home-banner/Banner_1.jpeg"
        description="Have questions about our coffee or want to place a custom order? We'd love to hear from you and help you find your perfect cup."
        subTitle="Contact Caffia"
      />
      <div className="page-container grid gap-6 pt-16 md:grid-cols-2 md:pt-24">
        <section className="rounded-2xl border border-latte bg-white p-6">
          <h2 className="font-heading text-2xl text-espresso">Bulk and office orders</h2>
          <p className="mt-2 leading-relaxed text-roast">
            Stocking an office pantry or planning a large order? Choose &quot;Bulk Order&quot; in the form below and tell us what you need.
          </p>
        </section>
        <section className="rounded-2xl border border-latte bg-white p-6">
          <h2 className="font-heading text-2xl text-espresso">Gifting and combo packs</h2>
          <p className="mt-2 leading-relaxed text-roast">
            Looking for a coffee gift? Choose &quot;For Gift&quot; in the form below, or see our combo pack in the shop.
          </p>
        </section>
      </div>
      <div className="page-container pt-12 md:pt-16">
        <SectionHeading
          eyebrow="Questions? Write to us"
          title="Customer support"
          description="Questions about an order or our coffee? Drop us a line and we'll get back to you."
        />
      </div>
      <section className="page-container grid grid-cols-1 gap-6 py-12 md:py-16 lg:grid-cols-2">
        <div>
        <ContactInfo />
        </div>
        <div>
          <ContactForm />
        </div>
        {/* <section className="">
          <div className="w-full flex justify-center mx-5">
            <form
              action=""
              className="md:px-28 mx-8 p-10 border-2 border-caffia rounded-xl w-full max-w-6xl"
              method="post"
            >
              <div className="md:flex md:justify-between">
                <div className="relative z-0 w-56 md:w-96">
                  <input
                    type="text"
                    id="full-name"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer"
                    placeholder=""
                  />
                  <label
                    htmlFor="full-name"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Full Name
                  </label>
                </div>

                <div className="relative z-0 md:my-0 my-6 w-56 md:w-96">
                  <input
                    type="email"
                    id="email"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer"
                    placeholder=""
                  />
                  <label
                    htmlFor="email"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Enter Email
                  </label>
                </div>
              </div>

              <div className="md:flex my-10 md:justify-between">
                <div className="relative z-0 w-56 md:w-96">
                  <input
                    type="text"
                    id="address"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer"
                    placeholder=""
                  />
                  <label
                    htmlFor="address"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Address
                  </label>
                </div>

                <div className="relative z-0 md:my-0 my-6 w-56 md:w-96">
                  <input
                    type="tel"
                    id="phone-number"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer"
                    placeholder=""
                  />
                  <label
                    htmlFor="phone-number"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Phone number
                  </label>
                </div>
              </div>

              <div className="md:flex my-10 md:justify-between">
                <div className="relative z-0 w-56 md:w-96">
                  <select
                    id="order-type"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer"
                    defaultValue=""
                  >
                    <option value="" disabled hidden></option>
                    <option value="bulk-order">Bulk Order</option>
                    <option value="for-gift">For Gift</option>
                    <option value="for-query">For Query</option>
                    <option value="personal-order">Personal Order</option>
                  </select>
                  <label
                    htmlFor="order-type"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Select Order Type
                  </label>
                </div>

                <div className="relative z-0 md:my-0 my-6 w-56 md:w-96">
                  <textarea
                    id="message"
                    className="block py-2.5 px-2.5 w-full text-caffia bg-transparent border-0 border-b-2 border-Greytext/80 appearance-none font-semibold text-base md:text-xl focus:outline-none focus:ring-0 focus:border-caffia peer resize-y min-h-10 max-h-40"
                    placeholder=""
                    rows="1"
                  />
                  <label
                    htmlFor="message"
                    className="absolute text-base text-Greytext duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 font-semibold peer-focus:text-caffia peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto"
                  >
                    Enter your message
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <button
                  className="inline-flex gap-2.5 items-center py-2 cursor-pointer px-32 hover:bg-amber duration-300 bg-caffia md:text-xl text-white font-semibold rounded-lg"
                  type="submit"
                >
                  SUBMIT <SendHorizontal />
                </button>
              </div>
            </form>
          </div>
        </section> */}
      </section>
    </>
  );
}

export default Contact;
