import { useState } from "react";
import { Settings, Bell, Shield, Database, Mail, Globe, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    // General Settings
    siteName: "EduVerse",
    siteEmail: "admin@eduverse.com",
    supportEmail: "support@eduverse.com",
    
    // Notifications
    emailNotifications: true,
    newUserNotifications: true,
    courseApprovalNotifications: true,
    systemAlerts: true,
    
    // Security
    requireEmailVerification: true,
    twoFactorAuth: false,
    autoLogoutMinutes: 30,
    
    // Platform
    maintenanceMode: false,
    allowNewRegistrations: true,
    teacherAutoApproval: false,
  });

  const handleSave = () => {
    toast.success("Settings saved successfully!");
  };

  const handleToggle = (key: keyof typeof settings) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleInputChange = (key: keyof typeof settings, value: string) => {
    setSettings({ ...settings, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold gradient-text mb-2">Admin Settings</h1>
        <p className="text-muted-foreground">Configure your platform settings and preferences</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="glass">
          <TabsTrigger value="general">
            <Settings className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="w-4 h-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="platform">
            <Globe className="w-4 h-4 mr-2" />
            Platform
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic platform configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input
                  id="siteName"
                  value={settings.siteName}
                  onChange={(e) => handleInputChange("siteName", e.target.value)}
                  className="glass"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="siteEmail">Site Email</Label>
                <Input
                  id="siteEmail"
                  type="email"
                  value={settings.siteEmail}
                  onChange={(e) => handleInputChange("siteEmail", e.target.value)}
                  className="glass"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input
                  id="supportEmail"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => handleInputChange("supportEmail", e.target.value)}
                  className="glass"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Manage admin notification settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="emailNotifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive email notifications for important events</p>
                </div>
                <Switch
                  id="emailNotifications"
                  checked={settings.emailNotifications}
                  onCheckedChange={() => handleToggle("emailNotifications")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="newUserNotifications">New User Notifications</Label>
                  <p className="text-sm text-muted-foreground">Get notified when new users register</p>
                </div>
                <Switch
                  id="newUserNotifications"
                  checked={settings.newUserNotifications}
                  onCheckedChange={() => handleToggle("newUserNotifications")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="courseApprovalNotifications">Course Approval Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive alerts for courses pending approval</p>
                </div>
                <Switch
                  id="courseApprovalNotifications"
                  checked={settings.courseApprovalNotifications}
                  onCheckedChange={() => handleToggle("courseApprovalNotifications")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="systemAlerts">System Alerts</Label>
                  <p className="text-sm text-muted-foreground">Critical system notifications and alerts</p>
                </div>
                <Switch
                  id="systemAlerts"
                  checked={settings.systemAlerts}
                  onCheckedChange={() => handleToggle("systemAlerts")}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure platform security options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="requireEmailVerification">Require Email Verification</Label>
                  <p className="text-sm text-muted-foreground">Users must verify email before accessing platform</p>
                </div>
                <Switch
                  id="requireEmailVerification"
                  checked={settings.requireEmailVerification}
                  onCheckedChange={() => handleToggle("requireEmailVerification")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">Require 2FA for all admin accounts</p>
                </div>
                <Switch
                  id="twoFactorAuth"
                  checked={settings.twoFactorAuth}
                  onCheckedChange={() => handleToggle("twoFactorAuth")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="space-y-2">
                <Label htmlFor="autoLogoutMinutes">Auto Logout (minutes)</Label>
                <Input
                  id="autoLogoutMinutes"
                  type="number"
                  value={settings.autoLogoutMinutes}
                  onChange={(e) => handleInputChange("autoLogoutMinutes", e.target.value)}
                  className="glass"
                />
                <p className="text-sm text-muted-foreground">Automatically log out inactive users</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platform" className="space-y-4">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle>Platform Configuration</CardTitle>
              <CardDescription>Control platform-wide settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="maintenanceMode">Maintenance Mode</Label>
                  <p className="text-sm text-muted-foreground">Temporarily disable platform access</p>
                </div>
                <Switch
                  id="maintenanceMode"
                  checked={settings.maintenanceMode}
                  onCheckedChange={() => handleToggle("maintenanceMode")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="allowNewRegistrations">Allow New Registrations</Label>
                  <p className="text-sm text-muted-foreground">Enable or disable new user signups</p>
                </div>
                <Switch
                  id="allowNewRegistrations"
                  checked={settings.allowNewRegistrations}
                  onCheckedChange={() => handleToggle("allowNewRegistrations")}
                />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="teacherAutoApproval">Teacher Auto-Approval</Label>
                  <p className="text-sm text-muted-foreground">Automatically approve teacher applications</p>
                </div>
                <Switch
                  id="teacherAutoApproval"
                  checked={settings.teacherAutoApproval}
                  onCheckedChange={() => handleToggle("teacherAutoApproval")}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2">
          <Save className="w-4 h-4" />
          Save All Settings
        </Button>
      </div>
    </div>
  );
};

export default AdminSettings;
