import { ArrowUpRight, BriefcaseBusiness, Mail, Phone, UserPlus } from "lucide-react";
import { LinkedInIcon, YoutubeIcon } from "@/components/ui/SocialIcons";

const GROUPS = [
  {
    icon: BriefcaseBusiness,
    title: "Business enquiries",
    subtitle: "Projects, services and demos",
    headerClass: "bg-brand-blue-50",
    badgeClass: "bg-brand-blue-500",
    accentClass: "text-brand-blue-500",
    phone: "+91 93447 69914",
    email: "vignesh@bigwigstech.com",
  },
  {
    icon: UserPlus,
    title: "Career enquiries",
    subtitle: "Jobs and applications",
    headerClass: "bg-orange-50",
    badgeClass: "bg-orange-700",
    accentClass: "text-orange-700",
    phone: "+91 63824 73625",
    email: "hr@bigwigstech.com",
  },
];

const SOCIAL_LINKS = [
  {
    icon: LinkedInIcon,
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/bigwigs-technologies",
    hoverClass: "hover:bg-[#0a66c2]",
  },
  {
    icon: YoutubeIcon,
    label: "YouTube",
    href: "https://www.youtube.com/@vigneshragupathy9340",
    hoverClass: "hover:bg-[#cc0000]",
  },
];

export default function ContactInfo() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {GROUPS.map((group) => {
        const GroupIcon = group.icon;
        const rows = [
          { icon: Phone, label: "Call us", value: group.phone, href: `tel:${group.phone.replace(/\s/g, "")}` },
          { icon: Mail, label: "Email us", value: group.email, href: `mailto:${group.email}` },
        ];

        return (
          <section
            key={group.title}
            className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_16px_40px_-28px_rgba(15,23,42,0.18)]"
          >
            <div className={`flex items-center gap-4 p-5 ${group.headerClass}`}>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${group.badgeClass}`}
              >
                <GroupIcon size={20} strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{group.title}</h3>
                <p className="text-sm text-slate-600">{group.subtitle}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 p-3">
              {rows.map(({ icon: RowIcon, label, value, href }) => (
                <a
                  key={label}
                  href={href}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition-colors duration-300 hover:border-slate-300 hover:bg-white"
                >
                  <RowIcon size={20} strokeWidth={1.75} className={`shrink-0 ${group.accentClass}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-slate-600">{label}</span>
                    <span className="block break-all text-base font-semibold text-slate-900">{value}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden className="shrink-0 text-slate-500" />
                </a>
              ))}
            </div>
          </section>
        );
      })}

      <section className="flex flex-wrap items-center justify-between lg:col-span-2 gap-4 rounded-[20px] border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-28px_rgba(15,23,42,0.18)]">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Follow us</h3>
          <p className="text-sm text-slate-600">News and updates from our team</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {SOCIAL_LINKS.map(({ icon: SocialIcon, label, href, hoverClass }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:text-white ${hoverClass}`}
            >
              <SocialIcon className="h-4 w-4" />
              {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
