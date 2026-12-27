import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  Download,
  Loader2,
  Share2,
  ShieldCheck,
  User,
  XCircle,
} from "lucide-react";
import GlassCard from "@/components/GlassCard";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CertificateData {
  name: string;
  id: string;
  date: string;
  achievement: string;
  type: "Winner" | "Runner Up" | "Participation";
  skills: string[];
  image?: string;
}

const CERTIFICATE_DATA: Record<string, CertificateData> = {
  "3s233jksdu3nas31a1qw": {
    name: "Zahin Islam",
    id: "3s233jksdu3nas31a1qw",
    date: "December 31, 2025",
    achievement: "Portfoliathon Champion",
    type: "Winner",
    skills: ["Winner - 1st Place", "Excellence in Portfoliathon 1.0", "Web Development", "UI/UX Design", "Project Management", "Technical Presentation"],
  },
  "k8j2n4m1p9o0l3k2j1h5": {
    name: "Daiyan Rahman",
    id: "k8j2n4m1p9o0l3k2j1h5",
    date: "December 31, 2025",
    achievement: "1st Runner Up",
    type: "Winner",
    skills: ["Winner - 2nd Place", "Great Achievement in Portfoliathon 1.0", "Full Stack Development", "Problem Solving", "Frontend Optimization", "React.js"],
  },
  "a1b2c3d4e5f6g7h8i9j0": {
    name: "Mustafa Shahadat Bhuiyan",
    id: "a1b2c3d4e5f6g7h8i9j0",
    date: "December 31, 2025",
    achievement: "2nd Runner Up",
    type: "Winner",
    skills: ["Winner - 3rd Place", "Great Achievement in Portfoliathon 1.0", "UI/UX Design", "Responsive Web Design", "Typography", "Color Theory"],
  },
  "z9y8x7w6v5u4t3s2r1q0": {
    name: "Muhammad Assad Ullah",
    id: "z9y8x7w6v5u4t3s2r1q0",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Web Development", "Backend Logic", "API Integration"],
    image: "/certificates/assadullah.png",
  },
  "m1n2b3v4c5x6z7l8k9j0": {
    name: "Abrar Tahir",
    id: "m1n2b3v4c5x6z7l8k9j0",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Frontend Engineering", "CSS Frameworks", "JavaScript"],
  },
  "p1o2i3u4y5t6r7e8w9q0": {
    name: "Aaliyan Adnan",
    id: "p1o2i3u4y5t6r7e8w9q0",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Web Design", "Visual Communication", "Technical Writing"],
  },
  "q1w2e3r4t5y6u7i8o9p0": {
    name: "Ridika Faria",
    id: "q1w2e3r4t5y6u7i8o9p0",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Frontend Development", "Creative Direction", "Presentation"],
  },
  "a0s9d8f7g6h5j4k3l2m1": {
    name: "Muzamil Khan",
    id: "a0s9d8f7g6h5j4k3l2m1",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Web Development", "UI Animation", "Layout Design"],
  },
  "z1x2c3v4b5n6m7q8w9e0": {
    name: "Isfar Nur",
    id: "z1x2c3v4b5n6m7q8w9e0",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Application Development", "Database Management", "Security"],
  },
  "r0t9y8u7i6o5p4a3s2d1": {
    name: "Md. Maheeb Hossain",
    id: "r0t9y8u7i6o5p4a3s2d1",
    date: "December 31, 2025",
    achievement: "Certificate of Achievement",
    type: "Winner",
    skills: ["Outstanding Performance in Portfoliathon 1.0", "Web Programming", "State Management", "Version Control"],
  },
  "f1g2h3j4k5l6z7x8c9v0": {
    name: "Badal Singh",
    id: "f1g2h3j4k5l6z7x8c9v0",
    date: "December 31, 2025",
    achievement: "Certificate of Participation",
    type: "Participation",
    skills: ["Great Achievement in Portfoliathon 1.0", "Web Development Basics", "HTML/CSS", "Community Engagement"],
  },
  "f1g2h3j4k5l6z7x8c9v3": {
    name: "Sandeep Kumar Behera",
    id: "f1g2h3j4k5l6z7x8c9v3",
    date: "December 31, 2025",
    achievement: "Certificate of Participation",
    type: "Participation",
    skills: ["Great Achievement in Portfoliathon 1.0", "Web Development Basics", "Frontend Foundations", "Innovation"],
  },
};

const Verification = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    setData(null);
    const timer = setTimeout(() => {
      if (id && CERTIFICATE_DATA[id]) {
        setData(CERTIFICATE_DATA[id]);
      }
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [id]);

  const handleDownload = () => {
    if (id) {
      const link = document.createElement("a");
      link.href = data?.image || `/certificates/${id}.png`;
      link.download = `Certificate_${data?.name.replace(/\s+/g, "_")}_CyberHub.png`;
      link.click();
    }
  };

  return (
    <>
      <SEO
        title={data ? `${data.name} — Certificate Verification` : "Certificate Verification — SCPSC Cyber Hub"}
        description={
          data
            ? `Verified Certificate of ${data.achievement} for ${data.name} from SCPSC Cyber Hub.`
            : "Verify the authenticity of SCPSC Cyber Hub certificates and credentials."
        }
        image={data?.image || (id ? `/certificates/${id}.png` : undefined)}
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-12 md:py-16">
          <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8 overflow-x-auto whitespace-nowrap">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/verify" className="hover:text-foreground transition-colors">
              Verify
            </Link>
            <span>/</span>
            <span className="text-foreground font-medium">Credential Details</span>
          </nav>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 min-h-[45vh]">
              <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
              <p className="text-sm text-muted-foreground">Validating digital credential...</p>
            </div>
          ) : data ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column - Info */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-2">
                    <CheckCircle className="h-4 w-4" aria-hidden="true" />
                    Verified Credential
                  </span>
                  <h1 className="text-3xl font-semibold tracking-tight text-foreground leading-tight">
                    {data.achievement}
                  </h1>
                </div>

                <GlassCard className="p-5 flex items-start gap-4">
                  <div className="h-11 w-11 rounded-full bg-primary/10 border border-primary/15 flex items-center justify-center shrink-0">
                    <User className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-foreground">{data.name}</p>
                    <p className="text-xs text-muted-foreground mb-2">Verified Recipient</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      SCPSC Cyber Hub certifies their completion and performance in{" "}
                      <span className="text-foreground font-medium">Portfoliathon Intra 1.0</span>.
                    </p>
                  </div>
                </GlassCard>

                <div className="divide-y divide-border border-y border-border">
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      <span>Issue Date</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">{data.date}</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Award className="h-4 w-4" aria-hidden="true" />
                      <span>Category</span>
                    </div>
                    <Badge variant="secondary" className="font-medium">
                      {data.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>Issuer</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">SCPSC Cyber Hub</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-foreground">Skills &amp; Recognition</h2>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.map((skill) => (
                      <Badge key={skill} variant="outline" className="font-normal text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button onClick={handleDownload} className="flex-1 gap-2 h-11">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download PNG
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-2 h-11"
                    onClick={() => {
                      const shareUrl = `${window.location.origin}/verify/${id}`;
                      navigator.clipboard.writeText(shareUrl);
                      toast({
                        title: "Link copied",
                        description: "Verification link has been copied to your clipboard.",
                      });
                    }}
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Copy Share Link
                  </Button>
                </div>
              </div>

              {/* Right Column - Preview */}
              <div className="lg:col-span-7">
                <div className="lg:sticky lg:top-24 space-y-4">
                  <GlassCard className="overflow-hidden p-3">
                    <div className="aspect-[1.414/1] relative bg-muted/50 rounded-xl flex items-center justify-center overflow-hidden">
                      <img
                        src={data?.image || `/certificates/${id}.png`}
                        alt={`Certificate for ${data.name}`}
                        className="w-full h-full object-contain"
                        loading="eager"
                        decoding="async"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/certificates/placeholder.png";
                        }}
                      />
                    </div>
                  </GlassCard>

                  <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground font-mono">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      ID: {data.id}
                    </span>
                    <span>Issued by SCPSC Cyber Hub</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-xl mx-auto py-12">
              <GlassCard className="p-8 sm:p-10 text-center">
                <div className="mx-auto mb-5 h-12 w-12 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                  <XCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
                </div>
                <h1 className="text-2xl font-semibold text-foreground mb-2">
                  Invalid Credential
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  The credential ID{" "}
                  <span className="font-mono text-destructive font-medium break-all">{id}</span>{" "}
                  could not be found in our directory. Please verify the link or contact SCPSC Cyber
                  Hub if you believe this is an error.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button variant="outline" asChild>
                    <Link to="/verify">Back to Directory</Link>
                  </Button>
                  <Button asChild>
                    <Link to="/">Go Home</Link>
                  </Button>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Informational Footer Notes */}
          <div className="mt-20 pt-10 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-muted-foreground">
            <div>
              <h2 className="font-semibold text-foreground mb-2">Verification Standards</h2>
              <p className="leading-relaxed">
                Digital credentials issued by SCPSC Cyber Hub are indexed with unique identifiers
                for straightforward verification.
              </p>
            </div>
            <div>
              <h2 className="font-semibold text-foreground mb-2">About Portfoliathon</h2>
              <p className="leading-relaxed">
                An intra-school portfolio building event organized by SCPSC Cyber Hub focused on
                practical web development and presentation skills.
              </p>
            </div>
            <div>
              <h2 className="font-semibold text-foreground mb-2">Official Registry</h2>
              <p className="leading-relaxed">
                Verified entries confirm participation and awards recorded by the SCPSC Cyber Hub
                executive committee.
              </p>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Verification;