import { ArrowRight, BookOpen, CalendarDays, FileText, Layers, Users } from "lucide-react";
import { workOsItem } from "@/components/navbar/navConfig";
import workOsLogo from "@/assests/workosLogo.webp";

const modules = [
  { icon: CalendarDays, label: "HRM" },
  { icon: Layers, label: "Projects" },
  { icon: BookOpen, label: "Training" },
  { icon: FileText, label: "Policies" },
];

export default function WorkOsCard() {
  return (
    <div className="w-full rounded-3xl border border-blue-100 bg-gradient-to-b from-blue-50/80 to-white p-5 shadow-[0_24px_48px_-24px_rgba(29,78,216,0.35)]">
      <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
        For Bigwigs Employees
      </span>

      <p className="mt-3 flex items-center gap-1 whitespace-nowrap text-[22px] font-semibold tracking-tight text-[#1232a8]">
        BIGWIGS
        {/* Crop the 735x218 logo from x=162 to drop its "B" icon. */}
        <span className="relative block aspect-[573/218] h-11 overflow-hidden">
          <img
            src={workOsLogo}
            alt="WorkOS"
            width={735}
            height={218}
            className="absolute right-0 top-0 h-full w-auto max-w-none"
          />
        </span>
      </p>

      <p className="mt-2 text-sm font-semibold leading-snug text-slate-900">
        One Team. One Workplace.
        <br />
        One Experience.
      </p>

      <ul className="mt-5 grid grid-cols-4 gap-2">
        {modules.map(({ icon: Icon, label }) => (
          <li key={label} className="flex flex-col items-center gap-1.5">
            <Icon size={22} strokeWidth={1.5} className="text-[#0b1742]" />
            <span className="text-[11px] font-semibold text-slate-700">{label}</span>
          </li>
        ))}
      </ul>

      <a
        href={workOsItem.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-3 text-[13px] font-semibold text-white transition-opacity duration-300 hover:opacity-90"
      >
        <Users size={16} />
        Access {workOsItem.name}
        <ArrowRight size={15} />
      </a>
    </div>
  );
}
