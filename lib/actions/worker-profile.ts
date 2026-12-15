"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

export type WorkerProfileActionState = {
  error?: string;
  success?: string;
};

type WorkerProfileSection =
  | "professional"
  | "pricing"
  | "availability"
  | "personal";

function getString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getNumber(formData: FormData, name: string) {
  const value = getString(formData, name);

  if (!value) return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getBoolean(formData: FormData, name: string) {
  return formData.get(name) === "true";
}

export async function updateWorkerProfile(
  _previousState: WorkerProfileActionState,
  formData: FormData,
): Promise<WorkerProfileActionState> {
  const { user } = await requireRole(["worker"]);
  const supabase = await createClient();

  const section = getString(formData, "section") as WorkerProfileSection;

  if (
    !["professional", "pricing", "availability", "personal"].includes(section)
  ) {
    return {
      error: "Invalid profile section. Please refresh and try again.",
    };
  }

  // Personal information
  if (section === "personal") {
    const firstName = getString(formData, "first_name");
    const lastName = getString(formData, "last_name");

    if (!firstName || !lastName) {
      return {
        error: "First name and last name are required.",
      };
    }

    if (firstName.length > 100 || lastName.length > 100) {
      return {
        error: "Names cannot exceed 100 characters.",
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        first_name: firstName,
        last_name: lastName,
      })
      .eq("id", user.id);

    if (error) {
      console.error("Worker personal information update error:", error);

      if (error.message.includes("PERSONAL_INFO_COOLDOWN")) {
        return {
          error:
            "You have already updated your name recently. You can update it again 30 days after your previous change.",
        };
      }

      return {
        error: "Unable to update your personal information. Please try again.",
      };
    }

    revalidatePath("/dashboard/worker/personal-information");
    revalidatePath("/dashboard/worker/profile");
    revalidatePath("/dashboard/worker");

    return {
      success: "Your personal information has been updated successfully.",
    };
  }

  // Remaining sections require a worker profile.
  const { data: workerProfile, error: workerProfileError } = await supabase
    .from("worker_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (workerProfileError) {
    console.error("Worker profile lookup error:", workerProfileError);

    return {
      error: "Unable to load your worker profile.",
    };
  }

  if (!workerProfile) {
    return {
      error:
        "Your worker profile has not been created yet. Please contact an administrator.",
    };
  }

  let updateData: {
    bio?: string | null;
    years_of_experience?: number;
    starting_price?: number;
    currency?: string;
    is_available?: boolean;
  };

  let successMessage: string;

  // Professional information
  if (section === "professional") {
    const bio = getString(formData, "bio");
    const yearsOfExperience = getNumber(formData, "years_of_experience");

    if (bio.length > 2000) {
      return {
        error: "Your bio cannot exceed 2000 characters.",
      };
    }

    if (
      yearsOfExperience === null ||
      !Number.isInteger(yearsOfExperience) ||
      yearsOfExperience < 0
    ) {
      return {
        error: "Please enter a valid number of years of experience.",
      };
    }

    updateData = {
      bio: bio || null,
      years_of_experience: yearsOfExperience,
    };

    successMessage =
      "Your professional information has been updated successfully.";
  }

  // Pricing preferences
  else if (section === "pricing") {
    const startingPrice = getNumber(formData, "starting_price");
    const currency = getString(formData, "currency") || "NGN";

    if (startingPrice === null || startingPrice < 0) {
      return {
        error: "Please enter a valid starting price.",
      };
    }

    const allowedCurrencies = ["NGN", "USD", "GBP", "EUR"];

    if (!allowedCurrencies.includes(currency)) {
      return {
        error: "Please select a valid currency.",
      };
    }

    updateData = {
      starting_price: startingPrice,
      currency,
    };

    successMessage = "Your pricing preferences have been updated successfully.";
  }

  // Work availability
  else {
    updateData = {
      is_available: getBoolean(formData, "is_available"),
    };

    successMessage = "Your work availability has been updated successfully.";
  }

  const { error: updateError } = await supabase
    .from("worker_profiles")
    .update(updateData)
    .eq("id", workerProfile.id)
    .eq("user_id", user.id);

  if (updateError) {
    console.error("Worker profile update error:", updateError);

    return {
      error: "Unable to update your worker profile. Please try again.",
    };
  }

  revalidatePath("/dashboard/worker/profile");
  revalidatePath("/dashboard/worker");
  revalidatePath(`/workers/${workerProfile.id}`);

  return {
    success: successMessage,
  };
}
