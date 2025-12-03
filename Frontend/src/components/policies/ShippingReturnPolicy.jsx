import React from "react";

const ShippingReturnPolicy = () => {
  return (
    <div className="bg-white text-gray-800 px-6 md:px-16 lg:px-24 py-10 leading-relaxed">
      <h1 className="text-3xl font-bold text-center text-gray-600 mb-8">
        Shipping & Return Policy
      </h1>

      {/* Shipping Policy Section */}
      <section className="mb-10">
        <h2 className="text-2xl font-semibold text-gray-500 mb-3">
          Shipping Policy 
        </h2>
        <p className="mb-4">
          At <span className="font-semibold">Prabha Tex Sarees</span>, we
          strive to deliver your products with the utmost care and efficiency.
          We are committed to providing reliable and prompt delivery services to
          all our customers.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-2">
           Shipping Charges:
        </h3>
        <ul className="list-disc list-inside space-y-2">
          <li>
            For all deliveries within <b>Tamil Nadu</b> — ₹30 per Kg
          </li>
          <li>
            For <b>Kerala, Karnataka & Andhra Pradesh</b> — ₹50 per Kg
          </li>
          <li>
            For <b>North India</b> — ₹100 per Kg
          </li>
        </ul>

        <p className="mt-4">
          Shipping charges will be calculated during checkout based on your
          destination and the total weight of your package.
        </p>

        <p className="mt-2">
          Our logistic courier partners include{" "}
          <b>Professional Courier</b>, <b>ST Courier</b>, and <b>DTDC</b>,
          covering Tamil Nadu, Kerala, Andhra Pradesh, Karnataka, and North
          India.
        </p>

        <p className="mt-2">
          <b>Pre-booking orders</b> will take additional time to deliver as
          mentioned in the product title or description.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-2">
           Estimated Delivery Time:
        </h3>
        <ul className="list-disc list-inside space-y-2">
          <li>Within Tamil Nadu: 2–3 working days</li>
          <li>Other States: 2–4 working days</li>
          <li>North India: 5–7 working days</li>
        </ul>

        <p className="mt-4">
          We ship throughout the week except on Sundays and public holidays.
          Orders placed before <b>3 p.m.</b> will be dispatched the same day.
        </p>

        <h3 className="text-xl font-semibold mt-6 mb-2">
           International Shipping:
        </h3>
        <ul className="list-disc list-inside space-y-2">
          <li>
            Charges are calculated during checkout based on destination and
            weight.
          </li>
          <li>Our logistic partner is <b>UG Flash Service</b>.</li>
          <li>Orders are delivered within 10–20 working days or earlier.</li>
          <li>
            Any additional customs, import duties, or taxes are borne by the
            customer.
          </li>
        </ul>

        <p className="mt-4">
          We are not liable for courier delays but will assist you in tracking
          your package through our logistics partners.
        </p>

        <p className="mt-4">
           <b>Contact:</b> 9025078787 <br />
           <b>Email:</b> prabatex07@gmail.com
        </p>
      </section>

      {/* Return Policy Section */}
      <section>
        <h2 className="text-2xl font-semibold text-gray-500 mb-3">
          Return Policy 
        </h2>
        <p className="mb-4">
          At <b>Prabha Tex Sarees</b>, we take great care to ensure that every
          saree meets high-quality standards. Hence, we have a{" "}
          <b>no return policy</b> except for damaged or wrong products.
        </p>

        <p className="mb-2">
          Slight color differences due to lighting or photography resolution are
          not accepted for exchanges.
        </p>

        <p className="mb-4">
          In case of damage or if you receive the wrong saree, we offer{" "}
          <b>exchange only</b> (no refund). A{" "}
          <b>parcel opening video without any cuts or edits</b> is compulsory to
          raise a complaint.
        </p>

        <p className="mb-4">
          If you believe you received the wrong or damaged saree, please contact
          us immediately at:
        </p>

        <ul className="list-disc list-inside space-y-2">
          <li>
             Email:{" "}
            <a
              href="mailto:prabatex07@gmail.com"
              className="text-gray-600 hover:underline"
            >
              prabatex07@gmail.com
            </a>
          </li>
          <li> WhatsApp: 9025078787</li>
        </ul>

        <p className="mt-4 font-semibold text-gray-700">
          No Refund Policy — Only product-to-product exchange is allowed for
          damaged or wrong items.
        </p>
      </section>
    </div>
  );
};

export default ShippingReturnPolicy;
