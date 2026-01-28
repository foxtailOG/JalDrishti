import React, { useState } from "react";
import {
  Save,
  RefreshCw,
  Database,
  Shield,
  Palette,
  Globe,
  Bell,
} from "lucide-react";

import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Switch } from "../components/ui/switch";
import { Separator } from "../components/ui/separator";

export function SettingsPage() {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      sms: true,
      alerts: true,
    },
    data: {
      autoRefresh: true,
      refreshInterval: 5,
      cacheEnabled: true,
      dataRetention: 90,
    },
    display: {
      darkMode: false,
      compactView: false,
      showTooltips: true,
      animationsEnabled: true,
    },
    api: {
      endpoint: "https://api.aquaforecast.com",
      timeout: 30,
      retries: 3,
    },
    security: {
      sessionTimeout: 60,
      twoFactorAuth: false,
      auditLogging: true,
    },
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  const updateSetting = (category: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-600 mt-1">Manage your AquaForecast preferences</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
          {isSaving ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notifications */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold">Notifications</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notifications">Email Notifications</Label>
              <Switch
                id="email-notifications"
                checked={settings.notifications.email}
                onCheckedChange={(checked) => updateSetting('notifications', 'email', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="push-notifications">Push Notifications</Label>
              <Switch
                id="push-notifications"
                checked={settings.notifications.push}
                onCheckedChange={(checked) => updateSetting('notifications', 'push', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="sms-notifications">SMS Alerts</Label>
              <Switch
                id="sms-notifications"
                checked={settings.notifications.sms}
                onCheckedChange={(checked) => updateSetting('notifications', 'sms', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="critical-alerts">Critical Alerts</Label>
              <Switch
                id="critical-alerts"
                checked={settings.notifications.alerts}
                onCheckedChange={(checked) => updateSetting('notifications', 'alerts', checked)}
              />
            </div>
          </div>
        </Card>

        {/* Data Settings */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold">Data Management</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-refresh">Auto Refresh</Label>
              <Switch
                id="auto-refresh"
                checked={settings.data.autoRefresh}
                onCheckedChange={(checked) => updateSetting('data', 'autoRefresh', checked)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="refresh-interval">Refresh Interval (minutes)</Label>
              <Input
                id="refresh-interval"
                type="number"
                value={settings.data.refreshInterval}
                onChange={(e) => updateSetting('data', 'refreshInterval', parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="cache-enabled">Enable Caching</Label>
              <Switch
                id="cache-enabled"
                checked={settings.data.cacheEnabled}
                onCheckedChange={(checked) => updateSetting('data', 'cacheEnabled', checked)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data-retention">Data Retention (days)</Label>
              <Input
                id="data-retention"
                type="number"
                value={settings.data.dataRetention}
                onChange={(e) => updateSetting('data', 'dataRetention', parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </Card>

        {/* Display Settings */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-semibold">Display Preferences</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="dark-mode">Dark Mode</Label>
              <Switch
                id="dark-mode"
                checked={settings.display.darkMode}
                onCheckedChange={(checked) => updateSetting('display', 'darkMode', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="compact-view">Compact View</Label>
              <Switch
                id="compact-view"
                checked={settings.display.compactView}
                onCheckedChange={(checked) => updateSetting('display', 'compactView', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="show-tooltips">Show Tooltips</Label>
              <Switch
                id="show-tooltips"
                checked={settings.display.showTooltips}
                onCheckedChange={(checked) => updateSetting('display', 'showTooltips', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="animations">Enable Animations</Label>
              <Switch
                id="animations"
                checked={settings.display.animationsEnabled}
                onCheckedChange={(checked) => updateSetting('display', 'animationsEnabled', checked)}
              />
            </div>
          </div>
        </Card>

        {/* API Settings */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Globe className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-semibold">API Configuration</h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-endpoint">API Endpoint</Label>
              <Input
                id="api-endpoint"
                value={settings.api.endpoint}
                onChange={(e) => updateSetting('api', 'endpoint', e.target.value)}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-timeout">Timeout (seconds)</Label>
              <Input
                id="api-timeout"
                type="number"
                value={settings.api.timeout}
                onChange={(e) => updateSetting('api', 'timeout', parseInt(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-retries">Max Retries</Label>
              <Input
                id="api-retries"
                type="number"
                value={settings.api.retries}
                onChange={(e) => updateSetting('api', 'retries', parseInt(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Security Settings */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-5 h-5 text-red-600" />
          <h3 className="text-lg font-semibold">Security & Privacy</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
            <Input
              id="session-timeout"
              type="number"
              value={settings.security.sessionTimeout}
              onChange={(e) => updateSetting('security', 'sessionTimeout', parseInt(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="two-factor">Two-Factor Authentication</Label>
            <Switch
              id="two-factor"
              checked={settings.security.twoFactorAuth}
              onCheckedChange={(checked) => updateSetting('security', 'twoFactorAuth', checked)}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="audit-logging">Audit Logging</Label>
            <Switch
              id="audit-logging"
              checked={settings.security.auditLogging}
              onCheckedChange={(checked) => updateSetting('security', 'auditLogging', checked)}
            />
          </div>
        </div>
      </Card>

      <Separator />
      
      {/* System Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Version</p>
            <p className="font-medium">v2.1.0</p>
          </div>
          <div>
            <p className="text-gray-500">Last Updated</p>
            <p className="font-medium">Jan 27, 2026</p>
          </div>
          <div>
            <p className="text-gray-500">Database</p>
            <p className="font-medium">Connected</p>
          </div>
          <div>
            <p className="text-gray-500">Status</p>
            <Badge className="bg-green-100 text-green-700">Operational</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}