import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettings() {
  const settings = await getSettings();
  return <SettingsForm settings={settings} />;
}
