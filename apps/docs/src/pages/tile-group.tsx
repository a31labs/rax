import { TileGroup } from "@a31labs/rax/tile-group";
import { Building2, Rocket, User } from "lucide-react";
import { useState } from "react";
import { ComponentPage } from "../ComponentPage";

const plans = [
  { value: "hobby", label: "Hobby", description: "One project, community support", icon: <User /> },
  { value: "pro", label: "Pro", description: "Unlimited projects, email support", icon: <Rocket /> },
  { value: "team", label: "Team", description: "Shared billing and roles", icon: <Building2 /> },
  { value: "enterprise", label: "Enterprise", description: "Talk to us first", disabled: true },
];

export function TileGroupPage() {
  const [plan, setPlan] = useState("pro");
  return (
    <ComponentPage
      inUse={<TileGroup label="Plan" value={plan} onValueChange={setPlan} items={plans} />}
      code={`<TileGroup label="Plan" value={plan} onValueChange={setPlan} items={plans} />`}
    />
  );
}
