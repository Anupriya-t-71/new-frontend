import { Button } from "@routeiq/ui";
import { useNavigate } from "react-router-dom";

export default function FleetPage() {
  const navigate = useNavigate();
  return (
    <div>
      <section className="page">
        <h1>Fleet Management</h1>
        <p>This is the Fleet Management page.</p>
      </section>
      <Button
        variant="primary"
        onClick={() => navigate("/auth/onboarding")}
        children={"Onboarding"}
      />
    </div>
  );
}
