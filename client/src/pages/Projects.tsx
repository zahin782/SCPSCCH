import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Check,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FolderOpen,
  Github,
  Lightbulb,
  RefreshCw,
  Shield,
} from "lucide-react";
import GlassCard from "@/components/GlassCard";
import ProjectThumbnail from "@/components/ProjectThumbnail";
import Reveal from "@/components/Reveal";
import SectionTitle from "@/components/SectionTitle";
import CyberButton from "@/components/CyberButton";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";

interface Project {
  id: number;
  title: string;
  description: string | null;
  tech: string[];
  category: string;
  github_url: string | null;
  demo_url: string | null;
  featured: boolean;
}

type Category = "CP" | "WEB-DEV" | "AI-ML";

const CATEGORIES: {
  id: Category;
  icon: typeof Code2;
  title: string;
  description: string;
}[] = [
  {
    id: "CP",
    icon: Code2,
    title: "Competitive Programming",
    description: "Algorithms, data structures, and problem-solving challenges",
  },
  {
    id: "WEB-DEV",
    icon: Shield,
    title: "Web Development",
    description: "Web applications, APIs, databases, and modern frameworks",
  },
  {
    id: "AI-ML",
    icon: Cpu,
    title: "AI / Machine Learning",
    description: "Machine learning, neural networks, and intelligent systems",
  },
];

const PROJECT_IDEAS: Record<Category, string[]> = {
  CP: [
    "Build a competitive programming practice platform with daily challenges",
    "Create an algorithm visualizer for sorting, searching, and graph algorithms",
    "Develop a code submission system with real-time judging for contests",
    "Build a problem recommendation engine based on skill level and weak areas",
    "Create a collaborative whiteboard for solving problems in teams",
    "Implement a segment tree visualizer with range queries",
    "Build a dynamic programming solution explainer",
    "Create a graph theory playground with BFS/DFS animations",
    "Develop a binary search practice tool with visual feedback",
    "Build a greedy algorithm simulator for scheduling problems",
    "Create a trie data structure visualizer for string matching",
    "Implement a union-find visualizer for connected components",
    "Build a shortest path algorithm comparator (Dijkstra vs Bellman-Ford)",
    "Create a convex hull visualizer with step-by-step explanation",
    "Develop a bit manipulation playground with binary operations",
    "Build a recursion tree visualizer for understanding call stacks",
    "Create a hash table collision resolver simulator",
    "Implement a priority queue visualizer with heap operations",
    "Build a topological sort animator for DAGs",
    "Create a maximum flow network visualizer",
    "Develop a string matching algorithm comparator (KMP, Rabin-Karp)",
    "Build a matrix exponentiation calculator for linear recurrences",
    "Create a modular arithmetic playground for competitive math",
    "Implement a number theory toolkit with prime factorization",
    "Build a geometry problem solver with coordinate visualization",
    "Create a game theory problem analyzer for zero-sum games",
    "Develop a probability problem simulator with Monte Carlo methods",
    "Build an interval scheduling optimizer",
    "Create a knapsack problem solver with backtracking visualization",
    "Implement a minimum spanning tree comparator (Kruskal vs Prim)",
    "Build a sliding window technique demonstrator",
    "Create a two-pointer algorithm animator",
    "Develop a meet-in-the-middle algorithm explainer",
    "Build a sqrt decomposition visualizer",
    "Create a heavy-light decomposition tutorial tool",
    "Implement a centroid decomposition visualizer for trees",
    "Build a suffix array constructor with LCP array",
    "Create an Aho-Corasick algorithm visualizer for multiple patterns",
    "Develop a Z-algorithm demonstrator for pattern matching",
    "Build a longest common subsequence finder with alignment",
    "Create an edit distance calculator with operation visualization",
    "Implement a coin change problem solver with DP states",
    "Build a rod cutting optimizer with memoization display",
    "Create a matrix chain multiplication optimizer",
    "Develop a traveling salesman problem approximator",
    "Build a subset sum problem solver with bit masking",
    "Create a strongly connected components finder (Tarjan/Kosaraju)",
    "Implement a bridge and articulation point detector",
    "Build an Euler path/circuit finder with visualization",
    "Create a bipartite matching solver with Hungarian algorithm",
    "Develop a 2-SAT problem solver with implication graphs",
    "Build a palindrome partitioning minimizer",
    "Create a digit DP problem solver framework",
    "Implement a bitmask DP visualizer for subset problems",
    "Build a tree DP tutorial with re-rooting technique",
    "Create a expected value calculator for probability DP",
    "Develop a problem difficulty estimator based on tags",
    "Build a virtual contest simulator with rating prediction",
    "Create a code template generator for common algorithms",
    "Implement a test case generator for stress testing",
    "Build a time complexity analyzer for submitted code",
    "Create a memory usage profiler for competitive solutions",
    "Develop a multi-language code translator for CP",
    "Build a problem statement parser with constraint extraction",
    "Create a competitive programming flashcard system",
    "Implement a spaced repetition system for algorithm concepts",
  ],
  "WEB-DEV": [
    "Build a real-time collaborative code editor with video chat integration",
    "Create an event management platform for SCPSC clubs and activities",
    "Develop a student portfolio generator that showcases projects beautifully",
    "Build a resource sharing platform for notes, tutorials, and study materials",
    "Create a campus marketplace for students to buy and sell items",
    "Develop a task management app with Kanban boards and team collaboration",
    "Build a blog platform with markdown support and syntax highlighting",
    "Create a social media dashboard aggregating multiple platforms",
    "Develop a booking system for campus facilities and equipment",
    "Build a quiz and assessment platform with automatic grading",
    "Create a job board connecting students with internship opportunities",
    "Develop a crowdfunding platform for student projects",
    "Build a mentorship matching platform for peer learning",
    "Create a campus news aggregator with push notifications",
    "Develop a study group finder with scheduling features",
    "Build a virtual classroom with whiteboard and screen sharing",
    "Create a feedback collection system with analytics dashboard",
    "Develop a skills tracking platform with learning paths",
    "Build a hackathon management system with team formation",
    "Create a code snippet library with search and categorization",
    "Develop a API documentation generator from code comments",
    "Build a component library showcase with live previews",
    "Create a CSS animation playground with export functionality",
    "Develop a responsive design tester for multiple devices",
    "Build a website performance analyzer with recommendations",
    "Create a SEO checker tool with improvement suggestions",
    "Develop a color palette generator with accessibility checks",
    "Build a typography explorer with font pairing suggestions",
    "Create an icon library manager with custom uploads",
    "Develop a form builder with validation rule generator",
    "Build a survey creator with branching logic support",
    "Create a landing page builder with drag-and-drop",
    "Develop an email template designer with preview",
    "Build a notification system with multiple channels",
    "Create a file upload service with progress tracking",
    "Develop an image optimization tool with CDN integration",
    "Build a URL shortener with analytics and QR codes",
    "Create a webhook testing and debugging tool",
    "Develop an API rate limiter with dashboard",
    "Build a database schema visualizer from SQL",
    "Create a migration generator for database changes",
    "Develop a cron job scheduler with monitoring",
    "Build a log aggregator with search and filtering",
    "Create an error tracking system with stack traces",
    "Develop a feature flag management system",
    "Build an A/B testing platform with statistics",
    "Create a user session replay tool for debugging",
    "Develop a real-time analytics dashboard",
    "Build a customer support chat widget",
    "Create a knowledge base with search functionality",
    "Develop a changelog generator from git commits",
    "Build a status page for service monitoring",
    "Create an incident management system",
    "Develop a deployment pipeline visualizer",
    "Build a container orchestration dashboard",
    "Create a serverless function manager",
    "Develop a WebSocket testing tool",
    "Build a GraphQL playground with schema explorer",
    "Create a REST API client with history",
    "Develop an OAuth flow debugger",
    "Build a JWT decoder and validator",
    "Create a password strength checker library",
    "Develop a CAPTCHA alternative with puzzles",
    "Build a two-factor authentication system",
    "Create a single sign-on integration hub",
    "Develop a privacy consent manager",
  ],
  "AI-ML": [
    "Build a smart attendance system using facial recognition",
    "Create a chatbot that answers questions about SCPSC courses and events",
    "Develop a study recommendation system based on learning patterns",
    "Build an image classifier for campus plant and wildlife identification",
    "Create an AI-powered resume analyzer and improvement suggester",
    "Develop a sentiment analyzer for social media feedback",
    "Build a plagiarism detector using NLP techniques",
    "Create a handwriting recognition system for note digitization",
    "Develop a voice-controlled campus navigation assistant",
    "Build a predictive text completion for coding environments",
    "Create an automated code review system using LLMs",
    "Develop a bug prediction model from code metrics",
    "Build a student performance predictor based on engagement",
    "Create a personalized tutoring system with adaptive difficulty",
    "Develop an emotion detection system from text",
    "Build a fake news detector for social media posts",
    "Create a language translation tool for campus communication",
    "Develop a summarization tool for research papers",
    "Build a question answering system for documentation",
    "Create an auto-tagging system for uploaded content",
    "Develop a recommendation engine for course selection",
    "Build a collaborative filtering system for study resources",
    "Create a knowledge graph builder from text documents",
    "Develop a named entity recognition system for campus data",
    "Build a topic modeling tool for research categorization",
    "Create a text-to-speech system with custom voices",
    "Develop a speech-to-text transcription service",
    "Build a meeting summarizer from audio recordings",
    "Create a podcast episode analyzer with key points",
    "Develop a music genre classifier using audio features",
    "Build an audio denoising tool for recordings",
    "Create a voice cloning system for accessibility",
    "Develop an object detection system for campus security",
    "Build a license plate recognition system for parking",
    "Create a crowd density estimator for event management",
    "Develop a gesture recognition interface for presentations",
    "Build a pose estimation system for sports analysis",
    "Create a medical image analysis tool for health studies",
    "Develop a satellite image analyzer for environmental studies",
    "Build a document layout analyzer for form processing",
    "Create an OCR system for multilingual documents",
    "Develop a signature verification system",
    "Build a product defect detection system using vision",
    "Create a virtual try-on system for merchandise",
    "Develop an AR filter creator using face detection",
    "Build a video content moderation system",
    "Create a highlight generator from long videos",
    "Develop a scene change detector for video editing",
    "Build a deepfake detection system",
    "Create a time series forecaster for resource planning",
    "Develop an anomaly detector for system monitoring",
    "Build a churn prediction model for user retention",
    "Create a demand forecasting system for events",
    "Develop a price optimization engine",
    "Build a fraud detection system for transactions",
    "Create a credit scoring model for student loans",
    "Develop a customer segmentation tool",
    "Build a next-best-action recommender",
    "Create a reinforcement learning game player",
    "Develop a self-driving simulation environment",
    "Build a robot path planning optimizer",
    "Create a drone navigation system",
    "Develop a smart energy management system",
    "Build a predictive maintenance system for equipment",
    "Create an inventory optimization model",
    "Develop a supply chain demand predictor",
    "Build a neural network architecture search tool",
    "Create an AutoML pipeline for beginners",
  ],
};

const Projects = () => {
  const location = useLocation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<Category>("CP");
  const [generatedIdea, setGeneratedIdea] = useState<string | null>(null);
  const [copiedIdea, setCopiedIdea] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      try {
        const res = await fetch("/api/projects");
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) {
            setProjects(data);
          }
        }
      } catch {
        // Leave empty state cleanly on error
      } finally {
        if (active) setLoadingProjects(false);
      }
    };
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (location.hash === "#future-ideas") {
      const target = document.getElementById("future-ideas");
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 50);
      }
    }
  }, [location.hash]);

  const handleGenerateIdea = () => {
    const pool = PROJECT_IDEAS[selectedCategory];
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (next === generatedIdea && pool.length > 1) {
      next = pool[(pool.indexOf(next) + 1) % pool.length];
    }
    setGeneratedIdea(next);
    setCopiedIdea(false);
  };

  const handleCopyIdea = async () => {
    if (!generatedIdea) return;
    try {
      await navigator.clipboard.writeText(generatedIdea);
      setCopiedIdea(true);
      setTimeout(() => setCopiedIdea(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const leadProject = projects.find((p) => p.title.toLowerCase().includes("portal")) || projects[0];
  const secondaryProjects = leadProject ? projects.filter((p) => p.id !== leadProject.id) : [];

  return (
    <>
      <SEO
        title="Projects & Future Ideas — SCPSC Cyber Hub"
        description="Explore student technology projects and browse curated project ideas across Competitive Programming, Web Development, and AI/ML."
        keywords="SCPSC Cyber Hub projects, student coding projects, project ideas, GitHub"
      />
      <div className="min-h-screen flex flex-col bg-background pt-16">
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <SectionTitle
              title="Projects Portfolio"
              subtitle="Student-built platforms, tools, and open-source work from SCPSC Cyber Hub."
              className="mb-0"
            />
            <a
              href="https://github.com/SCPSC-Cyber-Hub"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
            >
              <Github className="w-4 h-4" aria-hidden="true" />
              <span>SCPSC-Cyber-Hub on GitHub</span>
            </a>
          </div>

          {/* Portfolio Showcase with Alternating Rhythm */}
          <section className="pb-20 border-b border-border space-y-8">
            {loadingProjects ? (
              <GlassCard className="p-10 text-center text-sm text-muted-foreground">
                Loading projects...
              </GlassCard>
            ) : leadProject ? (
              <>
                {/* Lead Featured Project */}
                <Reveal>
                  <article className="group rounded-2xl border border-border hover:border-primary/35 bg-card shadow-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-all duration-200 hover:shadow-glass-hover">
                    <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-border min-h-[260px] ambient-grain">
                      <ProjectThumbnail
                        title={leadProject.title}
                        category={leadProject.category}
                        featured
                      />
                    </div>
                    <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <span className="section-accent-rule" aria-hidden="true" />
                          <p className="text-xs font-medium text-primary">
                            Featured Project · {leadProject.category}
                          </p>
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                          {leadProject.title}
                        </h2>
                        {leadProject.description && (
                          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                            {leadProject.description}
                          </p>
                        )}
                        {Array.isArray(leadProject.tech) && leadProject.tech.length > 0 && (
                          <p className="mt-5 text-xs font-mono text-muted-foreground">
                            {leadProject.tech.join(" · ")}
                          </p>
                        )}
                      </div>

                      <div className="mt-8 pt-5 border-t border-border flex flex-wrap items-center gap-5 text-sm font-medium">
                        {leadProject.demo_url && (
                          <a
                            href={leadProject.demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-primary hover:underline underline-offset-4"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            <span>Live Site</span>
                          </a>
                        )}
                        {leadProject.github_url && (
                          <a
                            href={leadProject.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Github className="w-4 h-4" aria-hidden="true" />
                            <span>View Source</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>

                {/* Secondary Project Grid */}
                {secondaryProjects.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {secondaryProjects.map((project, index) => (
                      <Reveal key={project.id} delay={index * 70} className="flex">
                        <article className="group w-full rounded-2xl border border-border hover:border-primary/35 bg-card shadow-glass overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-glass-hover">
                          <div className="aspect-[16/10] w-full border-b border-border overflow-hidden ambient-grain">
                            <ProjectThumbnail
                              title={project.title}
                              category={project.category}
                            />
                          </div>
                          <div className="p-6 sm:p-7 flex flex-col flex-grow justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <p className="text-xs font-medium text-primary">
                                  {project.category}
                                </p>
                                <span
                                  className="font-mono text-[11px] text-muted-foreground tabular-nums"
                                >
                                  {String(index + 2).padStart(2, "0")}
                                </span>
                              </div>
                              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                                {project.title}
                              </h3>
                              {project.description && (
                                <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed">
                                  {project.description}
                                </p>
                              )}
                              {Array.isArray(project.tech) && project.tech.length > 0 && (
                                <p className="mt-4 text-xs font-mono text-muted-foreground">
                                  {project.tech.join(" · ")}
                                </p>
                              )}
                            </div>

                            <div className="mt-6 pt-4 border-t border-border flex items-center gap-5 text-sm font-medium">
                              {project.github_url && (
                                <a
                                  href={project.github_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  <Github className="w-4 h-4" aria-hidden="true" />
                                  <span>Source</span>
                                </a>
                              )}
                              {project.demo_url && (
                                <a
                                  href={project.demo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-primary hover:underline underline-offset-4"
                                >
                                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                                  <span>Live Site</span>
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <GlassCard className="p-10 text-center max-w-2xl mx-auto">
                <FolderOpen className="w-10 h-10 text-primary mx-auto mb-4" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-foreground mb-2">
                  Projects Coming Soon
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto mb-6">
                  Our members are actively building new student projects. Visit our GitHub
                  organization to follow ongoing repositories and contributions.
                </p>
                <a
                  href="https://github.com/SCPSC-Cyber-Hub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <CyberButton variant="primary" size="md">
                    <Github className="w-4 h-4" aria-hidden="true" />
                    Visit GitHub Organization
                  </CyberButton>
                </a>
              </GlassCard>
            )}
          </section>

          {/* Future Ideas (Relocated from standalone /ideas page) */}
          <section id="future-ideas" className="pt-20 scroll-mt-24">
            <Reveal>
              <div className="max-w-2xl mb-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-2">
                  Concept Bank
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                  Future Ideas
                </h2>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed">
                  Select a focus area to explore project concepts from our curated collection across
                  Competitive Programming, Web Development, and AI/ML.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {CATEGORIES.map((category) => {
                const selected = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setGeneratedIdea(null);
                      setCopiedIdea(false);
                    }}
                    className={`text-left rounded-2xl p-5 border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      selected
                        ? "bg-card border-primary shadow-glass ring-1 ring-primary/25"
                        : "bg-card/85 dark:bg-card/50 border-border shadow-subtle hover:bg-card hover:border-primary/35 hover:shadow-glass"
                    }`}
                  >
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3.5 transition-colors ${
                        selected
                          ? "bg-primary text-primary-foreground"
                          : "bg-background border border-border text-primary"
                      }`}
                    >
                      <category.icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {category.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                      {category.description}
                    </p>
                    <p className="mt-3 text-xs font-mono text-muted-foreground tabular-nums">
                      {PROJECT_IDEAS[category.id].length} concepts
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-6">
              <CyberButton variant="primary" size="md" onClick={handleGenerateIdea}>
                {generatedIdea ? (
                  <>
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    Suggest Another Idea
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-4 h-4" aria-hidden="true" />
                    Suggest a Project Idea
                  </>
                )}
              </CyberButton>
              <span className="text-xs text-muted-foreground">
                Showing ideas for{" "}
                <strong className="font-medium text-foreground">
                  {CATEGORIES.find((c) => c.id === selectedCategory)?.title}
                </strong>
              </span>
            </div>

            {generatedIdea && (
              <div className="mb-8 rounded-2xl border border-primary/30 bg-card shadow-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 page-enter">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1.5">
                    Suggested Concept
                  </p>
                  <p className="text-lg font-medium text-foreground leading-relaxed">
                    {generatedIdea}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyIdea}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-background hover:bg-accent text-xs font-medium text-foreground transition-colors shrink-0 self-start sm:self-center"
                >
                  {copiedIdea ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <GlassCard className="p-6 sm:p-7">
              <div className="flex items-center justify-between gap-4 mb-5 pb-3 border-b border-border">
                <h3 className="text-sm font-semibold text-foreground">
                  Sample Concepts — {CATEGORIES.find((c) => c.id === selectedCategory)?.title}
                </h3>
                <span className="text-xs font-mono text-muted-foreground tabular-nums">
                  12 of {PROJECT_IDEAS[selectedCategory].length}
                </span>
              </div>
              <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3 text-sm text-muted-foreground">
                {PROJECT_IDEAS[selectedCategory].slice(0, 12).map((idea, index) => (
                  <li key={idea} className="flex items-baseline gap-3 leading-relaxed">
                    <span className="font-mono text-xs text-primary/70 tabular-nums shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{idea}</span>
                  </li>
                ))}
              </ol>
            </GlassCard>
          </section>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Projects;
