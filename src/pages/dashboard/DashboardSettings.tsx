import { User, Bell, Lock, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DashboardSettings = () => {
  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-4xl font-bold mb-2">
          <span className="gradient-text">Settings</span>
        </h1>
        <p className="text-muted-foreground">Manage your account preferences</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="glass">
          <TabsTrigger value="profile" className="gap-2">
            <User className="w-4 h-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock className="w-4 h-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="billing" className="gap-2">
            <CreditCard className="w-4 h-4" />
            Billing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-6">
            <h2 className="text-2xl font-bold">Profile Information</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  defaultValue="John Doe"
                  className="glass border-white/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  defaultValue="john.doe@example.com"
                  className="glass border-white/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  defaultValue="Passionate learner exploring new technologies"
                  className="glass border-white/20"
                />
              </div>

              <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                Save Changes
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-6">
            <h2 className="text-2xl font-bold">Notification Preferences</h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Course Updates</p>
                  <p className="text-sm text-muted-foreground">Get notified about new lessons and content</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Live Sessions</p>
                  <p className="text-sm text-muted-foreground">Reminders for upcoming live classes</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Achievement Badges</p>
                  <p className="text-sm text-muted-foreground">Notifications when you earn new badges</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Email Newsletter</p>
                  <p className="text-sm text-muted-foreground">Weekly digest of new courses and tips</p>
                </div>
                <Switch />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-6">
            <h2 className="text-2xl font-bold">Security Settings</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input
                  id="current-password"
                  type="password"
                  className="glass border-white/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  className="glass border-white/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  className="glass border-white/20"
                />
              </div>

              <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                Update Password
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="billing" className="mt-6">
          <div className="glass rounded-2xl p-6 space-y-6">
            <h2 className="text-2xl font-bold">Billing Information</h2>
            
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No payment method on file</p>
              <Button className="bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-500">
                Add Payment Method
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardSettings;
