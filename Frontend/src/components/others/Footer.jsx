import React from "react";
import {
  FaYoutube,
  FaFacebookF,
  FaWhatsapp,
  FaInstagram,
  FaMapMarkerAlt,
} from "react-icons/fa";
import logo from "../../assets/images/logo.png"; // adjust logo path if needed

const Footer = () => {
  return (
    <footer className="bg-white text-gray-900 border-t border-gray-200 py-10 px-6 sm:px-12 md:px-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-left">
        {/* Logo and Social Links */}
        <div className="flex flex-col items-center md:items-start space-y-5">
          <div className="flex justify-center md:justify-start">
            <img
              src={logo}
              alt="Prabha Tex"
              className="w-44 h-32 object-contain"
            />
          </div>

          <div className="flex justify-center md:justify-start space-x-4">
            <a
              href="https://youtube.com/@prabhatex-elampillai?si=aoL6oRY48l5XoAnl"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center border border-gray-400 rounded-full hover:bg-gray-100 transition"
            >
              <FaYoutube className="text-gray-800 text-lg" />
            </a>
            <a
              href="#"
              className="w-10 h-10 flex items-center justify-center border border-gray-400 rounded-full hover:bg-gray-100 transition"
            >
              <FaFacebookF className="text-gray-800 text-lg" />
            </a>
            <a
              href="https://www.instagram.com/prabha_tex_elampillai/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center border border-gray-400 rounded-full hover:bg-gray-100 transition"
            >
              <FaInstagram className="text-gray-800 text-lg" />
            </a>
            <a
              href="https://maps.app.goo.gl/14A79uAsVN7kmcqo7"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 flex items-center justify-center border border-gray-400 rounded-full hover:bg-gray-100 transition"
            >
              <FaMapMarkerAlt className="text-gray-800 text-lg" />
            </a>
          </div>

          <p className="text-sm text-gray-600 mt-4 text-center md:text-left">
            © 2025 Prabha Tex. All Rights Reserved.
          </p>
        </div>

        {/* Address Info */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Contact Us</h3>
          <div className="text-sm text-gray-700 leading-relaxed">
            <p className="font-semibold mb-2">Our Registered Address:</p>
            <p className="mb-3">
              Prabha Tex
              <br />
              Elampillai Bus stand opposite,
              <br />
              Near Natraj Theatre Elampillai Salem - 637502
            </p>
          </div>
        </div>

        {/* WhatsApp & Contact Section */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Get in Touch</h3>
          <div className="mt-4">
            <p className="text-sm text-gray-700 mt-1">
              Chat on WhatsApp Only:{" "}
              <a
                href="https://wa.me/919025078787"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                +91 9025078787
              </a>
            </p>
          </div>

          <div className="mt-4">
            <p className="text-sm text-gray-700 mt-1">
             WhatsApp Enquiry:{" "}
              <a
                href="https://wa.me/917598037878"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                +91 7598037878
              </a>
              {", "}
              <a
                href="https://wa.me/917810009030"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                +91 7810009030
              </a>
            </p>
          </div>

          <div className="mt-4">
            <p className="text-sm text-gray-700 mt-1">
              E-Mail ID:{" "}
              <a
                href="mailto:prabatex07@gmail.com"
                className="text-blue-600 hover:underline"
              >
                prabatex07@gmail.com
              </a>
            </p>
          </div>
        </div>

        {/* Help Section */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Support</h3>

          <div className="mt-4">
            <ul className="space-y-2 text-sm text-gray-700">
              <li>
                <a
                  href="/privacypolicy"
                  className="hover:underline hover:text-blue-600"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/termsofservice"
                  className="hover:underline hover:text-blue-600"
                >
                  Terms & Conditions
                </a>
              </li>
              <li>
                <a
                  href="/shippingreturnpolicy"
                  className="hover:underline hover:text-blue-600"
                >
                  Shipping & Return Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom spacing on mobile */}
      <div className="mt-10 text-xs text-gray-500 text-center md:hidden">
        Thank you for visiting Prabha Tex 💫
      </div>
    </footer>
  );
};

export default Footer;
