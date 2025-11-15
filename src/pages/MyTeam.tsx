import { Linkedin, Twitter, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const MyTeam = () => {
  const teamMembers = [
    {
      name: "Alex Thompson",
      role: "CEO & Founder",
      bio: "Former educator with 15+ years of experience in educational technology and a passion for making learning accessible to everyone.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "alex@eduverse.com"
      }
    },
    {
      name: "Sarah Martinez",
      role: "Chief Technology Officer",
      bio: "Tech visionary with expertise in AI and machine learning, leading our platform development and innovation.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "sarah@eduverse.com"
      }
    },
    {
      name: "Michael Chen",
      role: "Head of Content",
      bio: "Educational content expert ensuring quality and engagement across all our courses and learning materials.",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "michael@eduverse.com"
      }
    },
    {
      name: "Emily Rodriguez",
      role: "Lead Product Designer",
      bio: "UX/UI specialist crafting intuitive and beautiful learning experiences for students worldwide.",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "emily@eduverse.com"
      }
    },
    {
      name: "David Kim",
      role: "VP of Engineering",
      bio: "Software architect building scalable systems that power millions of learning sessions daily.",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "david@eduverse.com"
      }
    },
    {
      name: "Jessica Williams",
      role: "Head of Growth",
      bio: "Marketing strategist connecting learners with opportunities and growing our global community.",
      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop",
      social: {
        linkedin: "#",
        twitter: "#",
        email: "jessica@eduverse.com"
      }
    }
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-violet-500/20" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-sky-400/30 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-violet-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Meet Our <span className="gradient-text">Team</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              Passionate individuals dedicated to revolutionizing education and empowering learners worldwide
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="glass-strong p-12 md:p-16 border-primary/20 max-w-5xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Our <span className="gradient-text">Mission</span>
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We believe that quality education should be accessible to everyone, everywhere. 
              Our team works tirelessly to break down barriers to learning and create opportunities 
              for millions of students around the globe. Together, we're building the future of education.
            </p>
          </Card>
        </div>
      </section>

      {/* Team Members Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Leadership <span className="gradient-text">Team</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              The people behind EduVerse's success
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {teamMembers.map((member, index) => (
              <Card
                key={index}
                className="glass-strong p-8 border-primary/20 hover:scale-105 hover:glow-cyan transition-all duration-300 group"
              >
                <div className="relative mb-6">
                  <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-primary/30 group-hover:border-primary/60 transition-colors">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2">{member.name}</h3>
                  <p className="text-primary font-semibold mb-4">{member.role}</p>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {member.bio}
                  </p>

                  <div className="flex justify-center gap-3">
                    <a
                      href={member.social.linkedin}
                      className="w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                      aria-label="LinkedIn"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                    <a
                      href={member.social.twitter}
                      className="w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                      aria-label="Twitter"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                    <a
                      href={`mailto:${member.social.email}`}
                      className="w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                      aria-label="Email"
                    >
                      <Mail className="w-5 h-5" />
                    </a>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Team <span className="gradient-text">Impact</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Numbers that reflect our commitment
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            <Card className="glass-strong p-8 border-primary/20 text-center">
              <div className="text-4xl font-bold gradient-text mb-2">50+</div>
              <div className="text-muted-foreground">Team Members</div>
            </Card>
            <Card className="glass-strong p-8 border-primary/20 text-center">
              <div className="text-4xl font-bold gradient-text mb-2">15+</div>
              <div className="text-muted-foreground">Countries</div>
            </Card>
            <Card className="glass-strong p-8 border-primary/20 text-center">
              <div className="text-4xl font-bold gradient-text mb-2">100+</div>
              <div className="text-muted-foreground">Years Combined Experience</div>
            </Card>
            <Card className="glass-strong p-8 border-primary/20 text-center">
              <div className="text-4xl font-bold gradient-text mb-2">24/7</div>
              <div className="text-muted-foreground">Support Coverage</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Join Us CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="glass-strong p-12 md:p-16 border-primary/20 text-center max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Want to Join <span className="gradient-text">Our Team?</span>
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're always looking for talented, passionate individuals who want to make a difference in education.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
                onClick={() => window.location.href = '/career'}
              >
                View Open Positions
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="glass border-primary/50 hover:border-primary hover:bg-primary/10 hover:scale-105 transition-all duration-300 text-lg px-8 py-6"
                onClick={() => window.location.href = '/contact'}
              >
                Contact Us
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyTeam;