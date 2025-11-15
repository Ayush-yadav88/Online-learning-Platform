import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, Calendar, Clock, Users, Plus } from "lucide-react";

const LiveClasses = () => {
  const upcomingClasses = [
    {
      id: 1,
      title: "React Hooks Deep Dive",
      course: "Complete React Masterclass",
      date: "2025-11-01",
      time: "10:00 AM",
      duration: "2 hours",
      students: 45,
      status: "Scheduled",
    },
    {
      id: 2,
      title: "Node.js Authentication",
      course: "Node.js Backend Development",
      date: "2025-11-02",
      time: "2:00 PM",
      duration: "1.5 hours",
      students: 32,
      status: "Scheduled",
    },
    {
      id: 3,
      title: "Database Design Patterns",
      course: "Full Stack Web Development",
      date: "2025-11-03",
      time: "11:00 AM",
      duration: "2.5 hours",
      students: 67,
      status: "Scheduled",
    },
  ];

  const pastClasses = [
    {
      id: 4,
      title: "Introduction to TypeScript",
      course: "TypeScript Fundamentals",
      date: "2025-10-28",
      time: "3:00 PM",
      duration: "2 hours",
      students: 28,
      recording: true,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">Live Classes</h1>
          <p className="text-muted-foreground">Schedule and manage your live teaching sessions</p>
        </div>
        <Button className="gap-2 bg-gradient-to-r from-sky-400 to-violet-500 hover:from-sky-500 hover:to-violet-600">
          <Plus className="w-4 h-4" />
          Schedule New Class
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-sky-400/10">
              <Video className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">3</p>
              <p className="text-sm text-muted-foreground">Upcoming Classes</p>
            </div>
          </div>
        </Card>

        <Card className="glass border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-violet-400/10">
              <Users className="w-6 h-6 text-violet-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">144</p>
              <p className="text-sm text-muted-foreground">Total Attendees</p>
            </div>
          </div>
        </Card>

        <Card className="glass border-white/10 p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-pink-400/10">
              <Clock className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">6</p>
              <p className="text-sm text-muted-foreground">Hours This Week</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Upcoming Classes */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Upcoming Classes</h2>
        <div className="space-y-4">
          {upcomingClasses.map((classItem) => (
            <Card
              key={classItem.id}
              className="glass border-white/10 p-6 hover:border-primary/50 transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div className="flex gap-4 flex-1">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Video className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{classItem.title}</h3>
                      <Badge variant="secondary">{classItem.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{classItem.course}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {classItem.date}
                      </span>
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {classItem.time} ({classItem.duration})
                      </span>
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        {classItem.students} registered
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button 
                    size="sm"
                    className="bg-gradient-to-r from-sky-400 to-violet-500 hover:from-sky-500 hover:to-violet-600"
                    onClick={() => window.location.href = `/teacher/live-class/${classItem.id}`}
                  >
                    Start Class
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Past Classes */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Past Classes</h2>
        <div className="space-y-4">
          {pastClasses.map((classItem) => (
            <Card
              key={classItem.id}
              className="glass border-white/10 p-6 opacity-75"
            >
              <div className="flex items-start justify-between">
                <div className="flex gap-4 flex-1">
                  <div className="p-3 rounded-xl bg-muted/10">
                    <Video className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{classItem.title}</h3>
                      {classItem.recording && <Badge variant="secondary">Recorded</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{classItem.course}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {classItem.date}
                      </span>
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {classItem.time} ({classItem.duration})
                      </span>
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        {classItem.students} attended
                      </span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  View Recording
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveClasses;
