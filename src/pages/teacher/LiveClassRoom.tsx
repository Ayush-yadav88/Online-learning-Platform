import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  MonitorUp,
  MessageSquare,
  Users,
  Settings,
  PhoneOff,
  Send,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LiveClassRoom = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, user: "System", text: "Welcome to the live class!", time: "10:00 AM" },
  ]);

  const participants = [
    { id: 1, name: "Student 1", active: true },
    { id: 2, name: "Student 2", active: true },
    { id: 3, name: "Student 3", active: false },
  ];

  const handleEndClass = () => {
    toast({
      title: "Class Ended",
      description: "The live class has been ended successfully",
    });
    navigate("/teacher/live-classes");
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      setMessages([
        ...messages,
        {
          id: messages.length + 1,
          user: "Teacher",
          text: message,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setMessage("");
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      {/* Header */}
      <div className="glass border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold gradient-text">React Hooks Deep Dive</h1>
            <p className="text-sm text-muted-foreground">Complete React Masterclass</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Live
            </Badge>
            <Badge variant="outline" className="gap-2">
              <Users className="w-4 h-4" />
              {participants.filter(p => p.active).length} Active
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col p-6 gap-4">
          {/* Video Feed */}
          <Card className="flex-1 glass border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-violet-500/20 flex items-center justify-center">
              {isVideoOn ? (
                <div className="text-center">
                  <Video className="w-16 h-16 text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">Your video feed</p>
                </div>
              ) : (
                <div className="text-center">
                  <VideoOff className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Camera is off</p>
                </div>
              )}
            </div>
          </Card>

          {/* Controls */}
          <Card className="glass border-white/10 p-4">
            <div className="flex items-center justify-center gap-4">
              <Button
                variant={isVideoOn ? "default" : "destructive"}
                size="lg"
                className="rounded-full w-14 h-14"
                onClick={() => setIsVideoOn(!isVideoOn)}
              >
                {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </Button>

              <Button
                variant={isAudioOn ? "default" : "destructive"}
                size="lg"
                className="rounded-full w-14 h-14"
                onClick={() => setIsAudioOn(!isAudioOn)}
              >
                {isAudioOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </Button>

              <Button
                variant={isScreenSharing ? "default" : "outline"}
                size="lg"
                className="rounded-full w-14 h-14"
                onClick={() => setIsScreenSharing(!isScreenSharing)}
              >
                <MonitorUp className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="rounded-full w-14 h-14"
                onClick={() => setShowChat(!showChat)}
              >
                <MessageSquare className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="rounded-full w-14 h-14"
              >
                <Settings className="w-5 h-5" />
              </Button>

              <div className="w-px h-10 bg-border mx-2" />

              <Button
                variant="destructive"
                size="lg"
                className="rounded-full w-14 h-14"
                onClick={handleEndClass}
              >
                <PhoneOff className="w-5 h-5" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Sidebar - Chat & Participants */}
        {showChat && (
          <div className="w-96 border-l border-white/10 flex flex-col">
            {/* Participants */}
            <div className="p-4 border-b border-white/10">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Participants ({participants.length})
              </h3>
              <ScrollArea className="h-32">
                <div className="space-y-2">
                  {participants.map((participant) => (
                    <div
                      key={participant.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div
                        className={`w-2 h-2 rounded-full ${
                          participant.active ? "bg-green-500" : "bg-muted"
                        }`}
                      />
                      <span className={participant.active ? "" : "text-muted-foreground"}>
                        {participant.name}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Chat */}
            <div className="flex-1 flex flex-col">
              <div className="p-4 border-b border-white/10">
                <h3 className="font-semibold flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Live Chat
                </h3>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div key={msg.id} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{msg.user}</span>
                        <span className="text-xs text-muted-foreground">{msg.time}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{msg.text}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="p-4 border-t border-white/10">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  />
                  <Button size="icon" onClick={handleSendMessage}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveClassRoom;
