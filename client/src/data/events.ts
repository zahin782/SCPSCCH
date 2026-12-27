export interface ClubEvent {
  id: number;
  title: string;
  date: string;
  time: string | null;
  location: string | null;
  attendees: string | null;
  description: string | null;
  type: string;
  status: string;
  featured: boolean;
  image?: string;
}

const INITIAL_EVENTS: ClubEvent[] = [
  {
    id: 1,
    title: "PORTFOLIATHON INTRA 1.0",
    date: "December 31, 2025",
    time: "10:00 AM",
    location: "SCPSC Campus",
    attendees: "25+",
    description:
      "The biggest intra-school portfolio building hackathon. This event has ended. Special credits to President Saad, Program secretary Tanvir, Publicity Orko, and all executives and representatives for their dedication.",
    type: "Competition",
    status: "archive",
    featured: false,
    image: "/portfoliathon-og.jpg",
  },
];

export default INITIAL_EVENTS;