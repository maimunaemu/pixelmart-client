import { Suspense } from "react";
import { AuthLoading } from "@/components/auth/auth-loading";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <RegisterForm />
    </Suspense>
  );
}
