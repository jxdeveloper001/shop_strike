import { Diamond, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const ITEMS = [
  { icon: Truck, title: "Free Delivery", text: "On orders over ৳3,000" },
  { icon: ShieldCheck, title: "Secure Payment", text: "Cash on delivery & bKash" },
  { icon: RotateCcw, title: "Easy Returns", text: "Hassle-free within 30 days" },
  { icon: Diamond, title: "Premium Quality", text: "Full-grain leather, always" },
];

export default function TrustStrip() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-2 gap-4 rounded-2xl bg-cream-deep px-4 py-6 ring-1 ring-line lg:grid-cols-4">
        {ITEMS.map((item) => (
          <div key={item.title} className="flex items-center gap-3">
            <span className="rounded-full bg-white p-3 ring-1 ring-line">
              <item.icon className="h-5 w-5 text-chocolate" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-chocolate">{item.title}</span>
              <span className="block text-xs text-muted">{item.text}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
