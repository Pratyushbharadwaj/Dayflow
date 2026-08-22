import { signUpAction, signInAction } from "@/lib/auth/actions";
import { getAllEmployees } from "@/lib/repositories/employee";

async function run() {
  console.log("=== Testing Signup Flow with Demo Account ===");
  const formData = new FormData();
  formData.set("employeeId", "OIDEMO20260001");
  formData.set("name", "Demo User");
  formData.set("email", "demo.signup.user@company.com");
  formData.set("password", "Password123!");
  formData.set("role", "employee");

  try {
    const result = await signUpAction(null, formData);
    console.log("Signup Action returned result:", result);
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest: string }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      console.log("SUCCESS: Signup successfully initiated and redirected with digest:", (err as { digest: string }).digest);
    } else {
      console.error("FAILED with unexpected error:", err);
      process.exit(1);
    }
  }

  console.log("=== Verifying Employee Registry ===");
  const employees = await getAllEmployees();
  const found = employees.find((e) => e.email === "demo.signup.user@company.com");
  console.log("Found newly registered employee:", found?.name, found?.loginId, found?.email);

  if (!found) {
    console.error("ERROR: Employee record was not found in repository");
    process.exit(1);
  }

  console.log("=== Testing Sign-in with Newly Registered Account ===");
  const signInFormData = new FormData();
  signInFormData.set("email", "demo.signup.user@company.com");
  signInFormData.set("password", "Password123!");

  try {
    const signInResult = await signInAction(null, signInFormData);
    console.log("Sign-in returned result:", signInResult);
  } catch (err: unknown) {
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest: string }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      console.log("SUCCESS: Sign-in successfully verified and redirected with digest:", (err as { digest: string }).digest);
    } else {
      console.error("FAILED sign-in with unexpected error:", err);
      process.exit(1);
    }
  }

  console.log("=== ALL SIGNUP & SIGNIN SMOKE TESTS COMPLETED SUCCESSFULLY ===");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
