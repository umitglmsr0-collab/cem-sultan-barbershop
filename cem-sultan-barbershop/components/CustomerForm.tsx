"use client";

interface CustomerFormProps {
  customerName: string;
  customerPhone: string;
  customerNote: string;
  onChange: (field: "customerName" | "customerPhone" | "customerNote", value: string) => void;
}

const GOLD = "#c2b093";
const GOLD_DEEP = "#a8956d";

export default function CustomerForm({ customerName, customerPhone, customerNote, onChange }: CustomerFormProps) {
  const inputClass =
    "w-full bg-white/80 border border-stone-200/80 rounded-xl px-4 py-3.5 text-stone-800 placeholder-stone-300 text-sm " +
    "focus:outline-none focus:border-[#c2b093] focus:shadow-[0_0_0_3px_rgba(194,176,147,0.15)] " +
    "transition-all duration-300 backdrop-blur-sm";

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-stone-800 mb-1.5 tracking-tight">Bilgileriniz</h2>
      <p className="text-stone-400 mb-8 text-sm">
        Randevunuzu tamamlamak için iletişim bilgilerinizi girin
      </p>

      <div className="flex flex-col gap-5">
        {/* Name */}
        <div>
          <label className="block text-[10px] font-semibold text-stone-400 uppercase tracking-widest mb-2">
            Ad Soyad <span style={{ color: GOLD }}>*</span>
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => onChange("customerName", e.target.value)}
            placeholder="Ahmet Yılmaz"
            className={inputClass}
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-[10px] font-semibold text-stone-400 uppercase tracking-widest mb-2">
            Telefon <span style={{ color: GOLD }}>*</span>
          </label>
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => onChange("customerPhone", e.target.value)}
            placeholder="0532 000 00 00"
            className={inputClass}
          />
        </div>

        {/* Note */}
        <div>
          <label className="block text-[10px] font-semibold text-stone-400 uppercase tracking-widest mb-2">
            Not{" "}
            <span className="text-stone-300 normal-case tracking-normal font-normal text-xs">(isteğe bağlı)</span>
          </label>
          <textarea
            value={customerNote}
            onChange={(e) => onChange("customerNote", e.target.value)}
            placeholder="Özel istekleriniz veya notlarınız..."
            rows={3}
            className={inputClass + " resize-none"}
          />
        </div>

        {/* Privacy note */}
        <div
          className="flex items-start gap-3 p-4 rounded-xl border"
          style={{ background: `rgba(194,176,147,0.06)`, borderColor: `rgba(194,176,147,0.25)` }}
        >
          <span className="text-lg mt-0.5">🔒</span>
          <p className="text-stone-400 text-xs leading-relaxed">
            Bilgileriniz yalnızca randevunuz için kullanılır ve üçüncü taraflarla paylaşılmaz.
            Randevunuz onaylandıktan sonra bildirim alacaksınız.
          </p>
        </div>
      </div>
    </div>
  );
}
