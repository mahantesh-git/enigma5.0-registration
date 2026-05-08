import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useRef } from 'react';
import { Calendar, MapPin, Users, Trophy, ArrowRight, Sparkles, Shield, Cpu, Search, Terminal, Code, Brain, Gavel, FileSearch, Fingerprint, ArrowLeft, Clock } from 'lucide-react';
import CountdownTimer from '../components/CountdownTimer';
import Supertitle from '../components/Supertitle';
import ParallelogramButton from '../components/ParallelogramButton';

export const allEvents = [
  { 
    id: 'surprise', 
    category: 'technical',
    name: 'THE SURPRISE CHALLENGE', 
    description: 'A mysterious event where the rules and challenges are revealed only at the start. Expect the unexpected.', 
    longDescription: 'Prepare for the ultimate test of adaptability. THE SURPRISE CHALLENGE is a high-stakes event where nothing is as it seems. Teams will face a series of rapidly evolving tasks that test logic, creativity, and technical intuition. No preparation can save you here—only your ability to think on your feet.',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Lab 1',
    participants: 'Teams of 2',
    tags: ['Mystery', 'Adaptability', 'Logic'],
    icon: Sparkles,
    rounds: [
      {
        title: 'ROUND 1 — THE UNKNOWN',
        description: 'Everything you thought you knew has changed.',
        tasks: ['Pivot your strategy instantly', 'Solve multi-layered challenges', 'Navigate the evolving maze'],
        icon: Terminal
      },
      {
        title: 'ROUND 2 — SHIFTING GEARS',
        description: 'You must adapt to the initial set of mysterious constraints.',
        tasks: ['Analyze the revealed environment', 'Solve the first cryptic puzzle', 'Identify the provided coordinates'],
        icon: Code
      }
    ]
  },
  { 
    id: 'space-escape', 
    category: 'technical',
    name: 'MISSION OVERRIDE: SPACE ESCAPE', 
    description: 'A critical failure has occurred aboard your spaceship. Restore core systems before total shutdown.', 
    longDescription: 'A critical failure has occurred aboard your spaceship. You and your team must restore core systems before total shutdown. This immersive escape experience combines logic, coding, and problem-solving challenges.',
    image: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Lab 2',
    participants: 'Teams of 2',
    tags: ['Logic', 'Coding', 'Space'],
    icon: Cpu,
    rounds: [
      {
        title: 'ROUND 1 — BOOT SEQUENCE INIT',
        description: 'The spaceship has failed to initialize. Restore basic systems by solving startup errors and logical failures.',
        tasks: ['Solve logic and pattern puzzles', 'Fix basic code errors', 'Identify system flaws'],
        icon: Terminal
      },
      {
        title: 'ROUND 2 — SYSTEM FAILURE',
        description: 'Critical systems are malfunctioning mid-flight. Identify and fix issues across multiple modules.',
        tasks: ['Debug Python / JavaScript code', 'Fix system logic errors', 'Solve multi-step problems'],
        icon: Code
      },
      {
        title: 'ROUND 3 — FINAL OVERRIDE',
        description: 'The spaceship is unstable. Execute the final override to survive the mission.',
        tasks: ['Combine clues from previous rounds', 'Solve integrated final puzzle', 'Generate final override code'],
        icon: Fingerprint
      }
    ]
  },
  { 
    id: 'tech-detective', 
    category: 'technical',
    name: 'TECH DETECTIVE', 
    description: 'Someone has leaked confidential exam papers using anonymous emails and fake accounts. Trace the leak and uncover the culprit.', 
    longDescription: 'Someone has leaked confidential exam papers using anonymous emails and fake accounts. As a digital investigator, your job is to trace the leak, analyze the evidence, and uncover the culprit. This event challenges your logical thinking, analytical skills, and ability to connect hidden clues.',
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Lab 3',
    participants: 'Teams of 2',
    tags: ['Forensics', 'Investigation', 'Logic'],
    icon: Search,
    rounds: [
      {
        title: 'ROUND 0 — SYSTEM DIAGNOSTICS',
        description: 'Sift through scattered data and identify meaningful clues.',
        tasks: ['Analyze chat logs for suspicious patterns', 'Examine screenshots and metadata', 'Inspect email headers for anomalies', 'Identify fake vs real information'],
        icon: FileSearch
      },
      {
        title: 'ROUND 1 — DATABASE BREACH',
        description: 'Bypass security controls to access encrypted and deleted evidence.',
        tasks: ['Execute SQL injection attacks', 'Dump user credentials', 'Cross-reference access logs'],
        icon: Shield
      },
      {
        title: 'ROUND 2 — DIGITAL INVESTIGATION',
        description: 'Connect the dots and follow the digital trail.',
        tasks: ['Trace fake IP addresses', 'Analyze login activity patterns', 'Identify suspicious accounts', 'Map relationships between users'],
        icon: Search
      },
      {
        title: 'ROUND 3 — FINAL VERDICT',
        description: 'Use all collected evidence to identify the culprit.',
        tasks: ['Analyze all clues together', 'Identify the main attacker', 'Explain how the leak happened', 'Provide final justification'],
        icon: Gavel
      }
    ]
  },
  { 
    id: 'campus-monopoly', 
    category: 'non-technical',
    name: 'CAMPUS MONOPOLY', 
    description: 'The Campus is the Board. The Students are the Players.', 
    longDescription: 'The entire college campus becomes a LIVE Monopoly board where classrooms are properties and students are players. Teams earn, spend, and trade with custom Campus Credits while completing mini-challenges. Navigate the campus to buy properties, collect rent, and strategize to build your empire. Encounter twists like market crashes, tax raids, and jail zones. The richest and smartest team wins the title of Campus Tycoons!',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Campus Wide',
    participants: 'Teams of 4-6',
    tags: ['Strategy', 'Finance', 'Live Event'],
    icon: Sparkles
  },
  { 
    id: 'tech-courtroom', 
    category: 'non-technical',
    name: 'TECH COURTROOM', 
    description: 'Present and defend technical topics before a judge and jury.', 
    longDescription: 'Step into the Tech Courtroom to present and defend technical topics before a judge and jury. Teams will receive a main topic and subtopics to explain meanings, advantages, disadvantages, and real-world applications. Present your arguments logically and respectfully without direct debate with other teams. Raise objections if you spot incorrect information with valid proof. You will be evaluated on accuracy, presentation, and valid reasoning!',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Conference Room B',
    participants: 'Teams of 2-4',
    tags: ['Presentation', 'Analysis', 'Logic'],
    icon: Gavel
  },
  { 
    id: 'end-2-start', 
    category: 'non-technical',
    name: 'END 2 START', 
    description: 'The ultimate chain-based challenge using country and capital names.', 
    longDescription: 'The ultimate non-technical challenge where teams participate in a continuous chain-based game using country and city names. Starting with one name, participants must identify the corresponding country or capital and move to designated sheets. The next valid name must start with the last letter of the previous answer to continue the chain. Move quickly, verify carefully, and coordinate as a team. The team with the most correct chains wins!',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=1200',
    date: 'May 09, 2026',
    location: 'Innovation Hub',
    participants: 'Teams of 2',
    tags: ['Quick Thinking', 'Coordination', 'Trivia'],
    icon: Brain
  }
];

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const event = allEvents.find(e => e.id === id);
  const containerRef = useRef(null);

  if (!event) {
    return <Navigate to="/events" replace />;
  }

  return (
    <div className="pt-24 sm:pt-32 md:pt-40 pb-24 bg-brand-base" ref={containerRef}>
      <div className="w-full max-w-7xl px-4 sm:px-8 mx-auto">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-3 text-brand-muted hover:text-brand-cream transition-colors mb-8 md:mb-12 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-[0.2em] text-[10px]">Go Back</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-brand-brown border border-brand-brown-mid mb-20 overflow-hidden"
        >
          <div className="relative h-[300px] sm:h-[400px] md:h-[500px] overflow-hidden">
            <img
              src={event.image}
              alt={event.name}
              className="w-full h-full object-cover grayscale opacity-40"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-brown via-brand-brown/40 to-transparent" />
            
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-12 sm:left-12 sm:right-12">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-2 sm:gap-3 mb-4 md:mb-8"
              >
                {event.tags.map((tag) => (
                  <span key={tag} className="px-3 sm:px-4 py-1 bg-brand-accent/20 backdrop-blur-md text-[8px] sm:text-[10px] font-bold text-brand-cream uppercase tracking-[0.2em] border border-brand-accent/30">
                    {tag}
                  </span>
                ))}
              </motion.div>
              <h1 className="is-h1 mb-4 md:mb-6">{event.name}</h1>
              <p className="text-sm md:text-xl text-brand-muted max-w-3xl leading-relaxed line-clamp-3 md:line-clamp-none">{event.longDescription}</p>
            </div>
          </div>

          <div className="p-4 sm:p-8 md:p-12 grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-20">
            <div className="lg:col-span-2 space-y-12 md:space-y-20">
              {event.rounds && event.rounds.length > 0 && (
                <section>
                  <div className="flex items-center gap-4 mb-8 md:mb-12">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-accent flex items-center justify-center">
                      <Terminal className="w-5 h-5 md:w-6 md:h-6 text-white" />
                    </div>
                    <h2 className="is-h2">Event Rounds</h2>
                  </div>
                  <div className="space-y-8 md:space-y-12">
                    {event.rounds.map((round, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="relative p-5 sm:p-8 md:p-10 bg-brand-base border border-brand-brown-mid group"
                      >
                        <div className="absolute top-4 right-4 sm:top-10 sm:right-10 text-3xl sm:text-6xl md:text-8xl font-heading text-brand-brown-mid opacity-20 group-hover:text-brand-accent group-hover:opacity-10 transition-all">
                          0{index + 1}
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-8">
                          <div className="w-10 h-10 sm:w-16 sm:h-16 bg-brand-brown flex items-center justify-center shrink-0 border border-brand-accent/20 group-hover:border-brand-accent transition-colors">
                            <round.icon className="w-5 h-5 sm:w-8 sm:h-8 text-brand-accent" />
                          </div>
                          <div className="space-y-3 sm:space-y-6">
                            <h3 className="is-h3 text-brand-cream">{round.title}</h3>
                            <p className="text-brand-muted leading-relaxed text-sm sm:text-lg">{round.description}</p>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
                              {round.tasks.map((task, i) => (
                                <li key={i} className="flex items-center gap-2 text-[10px] sm:text-sm text-brand-muted">
                                  <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-brand-accent shrink-0" />
                                  {task}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 md:top-32 space-y-8">
                <div className="p-6 sm:p-10 bg-brand-base border border-brand-brown-mid relative overflow-hidden group">
                  <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand-accent/5 blur-3xl group-hover:bg-brand-accent/10 transition-colors" />
                  
                  <div className="mb-8 md:mb-12">
                    <CountdownTimer targetDate={event.date} />
                  </div>

                  <h3 className="is-h3 mb-6 md:mb-8">Event Details</h3>
                  <div className="space-y-6 md:space-y-8 mb-8 md:mb-12">
                    {[
                      { icon: Calendar, label: 'Date', value: event.date },
                      { icon: MapPin, label: 'Location', value: event.location },
                      { icon: Users, label: 'Participants', value: event.participants },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4 md:gap-5">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-brown flex items-center justify-center shrink-0 border border-brand-brown-mid">
                          <item.icon className="w-5 h-5 md:w-6 md:h-6 text-brand-accent" />
                        </div>
                        <div>
                          <p className="text-[8px] md:text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em] mb-1">{item.label}</p>
                          <p className="text-xs md:text-sm font-bold text-brand-cream uppercase tracking-widest">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <ParallelogramButton to={`/register?event=${event.id}`} className="w-full">
                    Register Now
                  </ParallelogramButton>
                  
                  <p className="mt-6 md:mt-8 text-center text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-brand-muted">
                    Limited slots available. Register before May 7th.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
