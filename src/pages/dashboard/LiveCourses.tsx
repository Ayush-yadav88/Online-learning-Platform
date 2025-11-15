import { Video, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

const liveCourses = [
  {
    id: 1,
    title: "React Advanced Patterns - Live Workshop",
    instructor: "Sarah Johnson",
    date: "Today, 3:00 PM",
    duration: "2 hours",
    attendees: 145,
    isLive: true,
  },
  {
    id: 2,
    title: "Machine Learning Bootcamp - Week 3",
    instructor: "David Park",
    date: "Tomorrow, 10:00 AM",
    duration: "3 hours",
    attendees: 89,
    isLive: false,
  },
  {
    id: 3,
    title: "UI/UX Design Critique Session",
    instructor: "Michael Chen",
    date: "Dec 28, 2:00 PM",
    duration: "1.5 hours",
    attendees: 67,
    isLive: false,
  },
];

const LiveCourses = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text">Live Courses</span>
        </h1>
        <p className="text-muted-foreground">Join live sessions and interact with instructors</p>
      </div>

      {/* Live Now Section */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          <h2 className="text-2xl font-bold">Live Now</h2>
        </div>
        <div className="space-y-4">
          {liveCourses.filter(course => course.isLive).map((course) => (
            <div key={course.id} className="glass-strong rounded-xl p-6 border-2 border-red-500/50 hover:glow-cyan transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      LIVE
                    </span>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {course.attendees} watching
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-muted-foreground mb-4">{course.instructor}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Video className="w-4 h-4" />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {course.date}
                    </span>
                  </div>
                </div>
                <Button className="bg-gradient-to-r from-red-500 to-pink-500 hover:shadow-lg hover:shadow-red-500/50">
                  Join Now
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-2xl font-bold mb-6">Upcoming Sessions</h2>
        <div className="space-y-4">
          {liveCourses.filter(course => !course.isLive).map((course) => (
            <div key={course.id} className="glass rounded-xl p-6 hover:scale-105 hover:glow-purple transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-muted-foreground mb-4">{course.instructor}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {course.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Video className="w-4 h-4" />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {course.attendees} registered
                    </span>
                  </div>
                </div>
                <Button variant="outline" className="glass border-primary/50">
                  Set Reminder
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveCourses;
