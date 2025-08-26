import React from "react";
import { FolderOpen } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="w-full bg-gradient-to-tl from-white via-orange-50 to-blue-100 py-20 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
                 
        {/* Left Text */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-6">
            SSPL Experiment Portal
          </h1>
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-8">
            The SSPL Experiment Portal is a unified platform for scientists, engineers, and specialists 
            across domains like IT, HR, Nanotechnology, VLSI, etc. It enables seamless project creation, structured 
            documentation, and stage-wise tracking with visual records, ensuring transparency, 
            collaboration, and innovation within the <span className="text-blue-800 font-semibold">Solid State Physics Laboratory (SSPL), DRDO</span>.
          </p>
           
          {/* Button */}
          <Link
            to="/projects"
            className="inline-flex items-center gap-3 bg-blue-600 text-white px-7 py-4 rounded-xl font-medium text-lg shadow-lg transform transition duration-300 hover:bg-blue-700 hover:scale-105 active:scale-95"
          >
            <FolderOpen size={22} />
            Explore Projects
          </Link>
        </div>

        {/* Right Image - Using placeholder */}
        <div className="flex-1">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
              alt="SSPL Laboratory - Modern research facility"
              className="rounded-2xl shadow-2xl w-full object-cover border border-gray-200 h-96"
              onError={(e) => {
                // Fallback to a solid color div if image fails to load
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            {/* Fallback div */}
            <div 
              className="rounded-2xl shadow-2xl w-full border border-gray-200 h-96 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold"
              style={{ display: 'none' }}
            >
              SSPL Laboratory
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}