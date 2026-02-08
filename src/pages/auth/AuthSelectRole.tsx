// src/pages/auth/AuthSelectRole.tsx
import { Shield, User, Headphones, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export default function AuthSelectRole() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-5xl space-y-12">

        {/* ---------------- HEADER ---------------- */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome to SignalZero
          </h1>

          <p className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            SignalZero is a coordinated emergency response system.
            Select your role to continue with the appropriate access
            and responsibilities.
          </p>
        </div>

        {/* ---------------- ROLE SELECTION ---------------- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Citizen */}
          <Card
            onClick={() => navigate("/login/citizen")}
            className="cursor-pointer p-8 border border-border
                       transition-colors hover:bg-muted/40"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>

                <h2 className="text-lg font-medium">
                  Citizen
                </h2>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Report emergencies, request assistance, and receive verified
                updates relevant to your city.
              </p>

              <div className="flex items-center text-sm font-medium text-primary">
                Continue as Citizen
                <ArrowRight className="ml-2 h-4 w-4" />
              </div>
            </div>
          </Card>

          {/* Operator */}
          <Card
            onClick={() => navigate("/login/authority")}
            className="cursor-pointer p-8 border border-border
                       transition-colors hover:bg-muted/40"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-high/10">
                  <Headphones className="h-5 w-5 text-high" />
                </div>

                <h2 className="text-lg font-medium">
                  Operator
                </h2>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Validate reported incidents, coordinate responders,
                and manage emergency workflows in real time.
              </p>

              <div className="flex items-center text-sm font-medium text-high">
                Operator Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </div>
            </div>
          </Card>

          {/* Administrator */}
          <Card
            onClick={() => navigate("/login/authority")}
            className="cursor-pointer p-8 border border-border
                       transition-colors hover:bg-muted/40"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-critical/10">
                  <Shield className="h-5 w-5 text-critical" />
                </div>

                <h2 className="text-lg font-medium">
                  Administrator
                </h2>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                Monitor system performance, manage users and policies,
                and oversee platform-wide operations.
              </p>

              <div className="flex items-center text-sm font-medium text-critical">
                Administrator Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </div>
            </div>
          </Card>

        </div>

        {/* ---------------- FOOTER ---------------- */}
        <p className="text-center text-xs text-muted-foreground">
          Operator and administrator accounts are provisioned internally
          to maintain system security and integrity.
        </p>
      </div>
    </div>
  );
}
