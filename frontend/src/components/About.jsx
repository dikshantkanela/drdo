import React from "react";
import { MapPin } from "lucide-react";

export default function About() {
  return (
    <section
      id="about"
      className="relative bg-gray-50 py-20 px-6 overflow-hidden"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark gradient overlay for better readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/60"></div>

      {/* Glassmorphic Card */}
      <div className="relative max-w-5xl mx-auto text-center backdrop-blur-xl bg-white/15 rounded-3xl shadow-2xl p-12 border border-white/30 transition-all duration-500 hover:bg-white/20 hover:scale-[1.02] hover:shadow-3xl">
        <h2 className="text-4xl md:text-5xl font-extrabold text-[#45d2e2] drop-shadow-lg mb-6">
          About SSPL, DRDO
        </h2>

        <p className="text-lg md:text-xl text-blue-100 leading-relaxed">
          The{" "}
          <span className="font-semibold text-blue-200">
            Solid State Physics Laboratory (SSPL)
          </span>{" "}
          is a premier research and development laboratory under the{" "}
          <span className="font-semibold text-blue-200">
            Defence Research and Development Organisation (DRDO)
          </span>
          . Located in Delhi, SSPL focuses on advanced semiconductor materials,
          devices, and technologies crucial for defence applications.
        </p>

        <p className="mt-6 text-lg md:text-xl text-blue-100 leading-relaxed">
          SSPL collaborates with academic institutions, industry partners, and
          defence agencies to develop state-of-the-art technologies and support
          India's self-reliance in critical electronic systems.
        </p>

        {/* Location Section */}
        <div className="mt-12">
          <h3 className="text-2xl md:text-3xl font-semibold text-[#45d2e2] mb-4">
            Location
          </h3>
          <p className="text-lg text-blue-100 leading-relaxed">
            <strong>Solid State Physics Laboratory (SSPL), DRDO</strong>
            <br />
            Lucknow Road, Timarpur,
            <br />
            Delhi – 110054, India
          </p>

          {/* Glassmorphic Button */}
          <a
            href="https://maps.app.goo.gl/uxUr2rhyQequPPgCA"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex items-center space-x-3 bg-white/20 backdrop-blur-lg border border-white/40 px-7 py-4 rounded-xl shadow-lg transition-all duration-300 hover:bg-white/30 hover:scale-110 hover:shadow-2xl active:scale-95"
          >
            <MapPin className="w-6 h-6 text-white transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12" />
            <span className="text-white font-medium">View on Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
}