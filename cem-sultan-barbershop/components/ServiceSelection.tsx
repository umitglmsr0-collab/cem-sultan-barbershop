"use client";

import { Service } from "@/lib/types";
import { SERVICES } from "@/lib/constants";
import { Scissors, Zap, Star, Palette, Leaf } from "lucide-react";

interface ServiceSelectionProps {
  activeService: Service | null;
  onSelect: (service: Service) => void;
}

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  haircut: <Scissors className="w-5 h-5" strokeWidth={2} />,
  beard:   <Zap      className="w-5 h-5" strokeWidth={2} />,
  combo:   <Star     className="w-5 h-5" strokeWidth={2} />,
  color:   <Palette  className="w-5 h-5" strokeWidth={2} />,
  skin:    <Leaf     className="w-5 h-5" strokeWidth={2} />,
};

const GOLD_DEEP = "#a8956d";
const GOLD      = "#c2b093";

export default function ServiceSelection({ activeService, onSelect }: ServiceSelectionProps) {
  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-stone-800 mb-1.5 tracking-tight">Hizmet Seçin</h2>
      <p className="text-stone-500 mb-8 text-sm">Size özel premium bakım hizmetlerimiz</p>

      <div className="flex flex-col gap-3">
        {SERVICES.map((service) => {
          const isActive = activeService?.id === service.id;
          const icon = SERVICE_ICONS[service.id];

          return (
            <button
              key={service.id}
              onClick={() => onSelect(service)}
              className={`group relative w-full text-left rounded-2xl border-2 overflow-hidden transition-all duration-300 focus:outline-none cursor-pointer
                ${isActive
                  ? "border-amber-600 bg-white shadow-xl shadow-amber-500/10 scale-[1.01]"
                  : "border-stone-300/60 bg-white shadow-md hover:border-amber-600 hover:shadow-xl hover:shadow-amber-500/10 hover:scale-[1.01]"}`}
            >
              {/* Left warm accent bar — thicker and more vibrant */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl transition-all duration-300
                  ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-70"}`}
                style={{ background: `linear-gradient(to bottom, #d97706, ${GOLD_DEEP})` }}
              />

              <div className="flex items-center gap-4 px-5 py-4 pl-6">
                {/* Icon box — stronger amber tones */}
                <div
                  className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 border
                    ${isActive
                      ? "bg-amber-50 border-amber-200"
                      : "bg-stone-50 border-stone-200 group-hover:bg-amber-50 group-hover:border-amber-200"}`}
                  style={{ color: isActive ? "#d97706" : GOLD_DEEP }}
                >
                  {icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold text-sm leading-snug transition-colors duration-300
                    ${isActive ? "text-stone-900" : "text-stone-800 group-hover:text-stone-900"}`}>
                    {service.name}
                  </h3>
                  <p className="text-stone-500 text-xs mt-0.5 leading-relaxed line-clamp-1">
                    {service.description}
                  </p>
                </div>

                {/* Price + duration — stronger contrast */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <span className={`text-base font-extrabold tracking-tight transition-colors duration-300
                    ${isActive ? "text-stone-900" : "text-stone-800"}`}>
                    {service.price.toLocaleString("tr-TR")}
                    <span className="text-sm font-semibold ml-0.5">₺</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border whitespace-nowrap transition-all duration-300
                      ${isActive
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-stone-100 border-stone-300 text-stone-500 group-hover:bg-amber-50 group-hover:border-amber-200 group-hover:text-amber-700"}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-amber-500" : "bg-stone-400 group-hover:bg-amber-500"}`} />
                    {service.duration} dk
                  </span>
                </div>
              </div>

              {/* Active bottom shimmer line */}
              {isActive && (
                <div
                  className="absolute bottom-0 left-6 right-6 h-px"
                  style={{ background: `linear-gradient(90deg, transparent, ${GOLD}80, transparent)` }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
