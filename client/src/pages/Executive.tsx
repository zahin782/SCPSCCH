import { useState } from "react";
import { Github, Linkedin, Mail, Twitter } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionTitle from "@/components/SectionTitle";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ExecutiveMember {
  name: string;
  role: string;
  title: string;
  bio: string;
  image: string;
  isPresident: boolean;
  socials: {
    github: string;
    linkedin: string;
    twitter: string;
    email: string;
  };
}

const executives2025: ExecutiveMember[] = [
  {
    name: "Saad Bin Tofayel",
    role: "President",
    title: "Executive Committee 2025-26",
    bio: "Leading SCPSC Cyber Hub with vision and dedication to build the future through technology and innovation.",
    image: "/executives/president.png",
    isPresident: true,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Maisa Tabassum",
    role: "General Secretary",
    title: "Executive Committee 2025-26",
    bio: "Managing club operations and ensuring smooth coordination across all activities.",
    image: "/executives/general-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Safwan Baari",
    role: "Vice President",
    title: "Executive Committee 2025-26",
    bio: "Supporting club leadership and coordinating across all core modules.",
    image: "/executives/vice-president.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Aayan Bin Alamgir",
    role: "Organizing Secretary",
    title: "Executive Committee 2025-26",
    bio: "Planning and organizing events and activities for the club.",
    image: "/executives/organizing-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Tanvir Alam Rifat",
    role: "Program Secretary",
    title: "Executive Committee 2025-26",
    bio: "Managing programs and workshops for skill development.",
    image: "/executives/program-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Tahsina Azad Ariba",
    role: "Office Secretary",
    title: "Executive Committee 2025-26",
    bio: "Handling administrative tasks and official communications.",
    image: "/executives/office-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Sattik Sarker",
    role: "Asst. Office Secretary",
    title: "Executive Committee 2025-26",
    bio: "Assisting with administrative tasks and communications.",
    image: "/executives/asst-office-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Ahnaf Hassan Orko",
    role: "Publicity Secretary",
    title: "Executive Committee 2025-26",
    bio: "Managing publicity and outreach for club activities.",
    image: "/executives/publicity-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Shadiq Al Murtoza",
    role: "Treasurer",
    title: "Executive Committee 2025-26",
    bio: "Managing club finances and budget allocations.",
    image: "/executives/treasurer.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Nasira Husna Srizany",
    role: "Executive",
    title: "Executive Committee 2025-26",
    bio: "Supporting club activities and initiatives.",
    image: "/executives/executive.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
];

const executives2024: ExecutiveMember[] = [
  {
    name: "Ahmed Abdur Rafi",
    role: "President",
    title: "Executive Committee 2024-25",
    bio: "Leading SCPSC Cyber Hub with vision and dedication.",
    image: "/executives-2024-25/president.png",
    isPresident: true,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Saad Bin Tofayel",
    role: "General Secretary",
    title: "Executive Committee 2024-25",
    bio: "Managing club operations and coordination.",
    image: "/executives-2024-25/general-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Alif Al-Arafat",
    role: "Vice President",
    title: "Executive Committee 2024-25",
    bio: "Supporting club leadership and initiatives.",
    image: "/executives-2024-25/vice-president.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Ahnaf Islam",
    role: "Organizing Secretary",
    title: "Executive Committee 2024-25",
    bio: "Planning and organizing club events.",
    image: "/executives-2024-25/organizing-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Mahadi Mahmud",
    role: "Program Secretary",
    title: "Executive Committee 2024-25",
    bio: "Managing programs and workshops.",
    image: "/executives-2024-25/program-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Jarin Mobashira Feema",
    role: "Office Secretary",
    title: "Executive Committee 2024-25",
    bio: "Handling administrative tasks.",
    image: "/executives-2024-25/office-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Safwan Baari",
    role: "Joint Secretary",
    title: "Executive Committee 2024-25",
    bio: "Coordinating club activities.",
    image: "/executives-2024-25/joint-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Mounota Binte Mostafiz",
    role: "Publicity Secretary",
    title: "Executive Committee 2024-25",
    bio: "Managing publicity and outreach.",
    image: "/executives-2024-25/publicity-secretary.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Tahsina Azad Ariba",
    role: "Treasurer",
    title: "Executive Committee 2024-25",
    bio: "Managing club finances.",
    image: "/executives-2024-25/treasurer.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Maisa Tabassum",
    role: "Executive Member",
    title: "Executive Committee 2024-25",
    bio: "Supporting club activities.",
    image: "/executives-2024-25/executive-1.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Tahsin Abid",
    role: "Executive Member",
    title: "Executive Committee 2024-25",
    bio: "Supporting club initiatives.",
    image: "/executives-2024-25/executive-2.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
  {
    name: "Abidur Rahman Ifrad",
    role: "Executive Member",
    title: "Executive Committee 2024-25",
    bio: "Supporting club activities.",
    image: "/executives-2024-25/executive-3.png",
    isPresident: false,
    socials: { github: "#", linkedin: "#", twitter: "#", email: "contact.scpscch@gmail.com" },
  },
];

const Executive = () => {
  const [activeYear, setActiveYear] = useState<"2025-26" | "2024-25">("2025-26");
  const [selectedMember, setSelectedMember] = useState<ExecutiveMember | null>(null);

  const executives = activeYear === "2025-26" ? executives2025 : executives2024;
  const president = executives.find((e) => e.isPresident);
  const otherMembers = executives.filter((e) => !e.isPresident);

  return (
    <>
      <SEO
        title="Executive Committee — SCPSC Cyber Hub"
        description="Meet the executive committees of SCPSC Cyber Hub for the 2025-26 and 2024-25 terms."
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <SectionTitle
              title="Executive Committee"
              subtitle="Student leaders guiding SCPSC Cyber Hub operations and activities."
              className="mb-0"
            />

            <div className="inline-flex items-center p-1 rounded-lg bg-secondary border border-border self-start sm:self-auto shrink-0">
              {(["2025-26", "2024-25"] as const).map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => setActiveYear(year)}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150 tabular-nums whitespace-nowrap ${
                    activeYear === year
                      ? "bg-card text-foreground shadow-subtle"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {/* President Editorial Feature */}
          {president && (
            <Reveal className="mb-10">
              <article
                onClick={() => setSelectedMember(president)}
                className="group cursor-pointer rounded-2xl border border-border bg-card shadow-glass overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glass-hover"
              >
                <div className="md:col-span-4 aspect-square md:aspect-auto overflow-hidden bg-muted border-b md:border-b-0 md:border-r border-border">
                  <img
                    src={president.image}
                    alt={president.name}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="md:col-span-8 p-7 sm:p-10 flex flex-col justify-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                    {president.title} · Leadership
                  </p>
                  <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground">
                    {president.name}
                  </h2>
                  <p className="text-base font-medium text-muted-foreground mt-1 mb-4">
                    {president.role}
                  </p>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl mb-6">
                    {president.bio}
                  </p>
                  <div>
                    <a
                      href={`mailto:${president.socials.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-accent text-xs font-medium text-foreground transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      <span>Contact President</span>
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {/* Committee Portrait Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherMembers.map((member, index) => (
              <Reveal key={`${activeYear}-${member.name}`} delay={(index % 3) * 45} className="flex">
                <article
                  onClick={() => setSelectedMember(member)}
                  className="group cursor-pointer w-full rounded-2xl border border-border bg-card shadow-glass overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-glass-hover"
                >
                  <div className="aspect-square overflow-hidden bg-muted border-b border-border">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display text-lg font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors">
                      {member.name}
                    </h3>
                    <p className="text-sm font-medium text-primary mt-0.5">{member.role}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-2.5 flex-grow">
                      {member.bio}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </main>

        <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
          <DialogContent className="max-w-xl bg-card border-border">
            {selectedMember && (
              <>
                <DialogHeader>
                  <DialogTitle className="sr-only">{selectedMember.name}</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col sm:flex-row gap-6 pt-2">
                  <div className="w-40 h-40 rounded-xl overflow-hidden border border-border bg-muted shrink-0 mx-auto sm:mx-0">
                    <img
                      src={selectedMember.image}
                      alt={selectedMember.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="text-center sm:text-left flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                      {selectedMember.title}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-foreground tracking-tight">
                      {selectedMember.name}
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground mt-0.5 mb-3">
                      {selectedMember.role}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      {selectedMember.bio}
                    </p>
                    <div className="flex justify-center sm:justify-start gap-2 flex-wrap">
                      {[
                        { icon: Github, href: selectedMember.socials.github, label: "GitHub" },
                        { icon: Linkedin, href: selectedMember.socials.linkedin, label: "LinkedIn" },
                        { icon: Twitter, href: selectedMember.socials.twitter, label: "Twitter" },
                        { icon: Mail, href: `mailto:${selectedMember.socials.email}`, label: "Email" },
                      ].map(({ icon: Icon, href, label }) => (
                        <a
                          key={label}
                          href={href}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border hover:bg-accent text-xs font-medium text-foreground transition-colors"
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{label}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>

        <Footer />
      </div>
    </>
  );
};

export default Executive;
