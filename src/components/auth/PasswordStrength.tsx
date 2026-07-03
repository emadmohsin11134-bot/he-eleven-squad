import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const getStrength = (pass: string) => {
    let strength = 0;
    if (pass.length > 7) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[0-9]/.test(pass)) strength++;
    if (/[^A-Za-z0-9]/.test(pass)) strength++;
    return strength;
  };

  const strength = getStrength(password);
  const strengthText = ["Weak", "Fair", "Good", "Strong"];
  const strengthColor = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-500",
    "bg-green-500",
  ];

  return (
    <div className="space-y-2">
      <div className="flex gap-1 h-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              "h-full w-full rounded-full transition-colors",
              i < strength ? strengthColor[strength - 1] : "bg-white/10"
            )}
          />
        ))}
      </div>
      {password.length > 0 && (
        <p
          className={cn(
            "text-xs",
            strength >= 3 ? "text-green-400" : "text-muted-foreground"
          )}
        >
          {strengthText[strength - 1] || "Too short"}
        </p>
      )}
    </div>
  );
}
