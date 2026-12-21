import { getSetupStatus } from "@/lib/config";
import { SetupBanner } from "@/components/SetupBanner";

export const dynamic = "force-dynamic";

export default function SetupPage() {
  const status = getSetupStatus();
  return <SetupBanner status={status} />;
}
