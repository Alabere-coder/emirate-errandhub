"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-role";

type SaveJobResult = {
  success: boolean;
  error?: string;
};

async function getWorkerContext() {
  const { user, supabase } = await requireRole(["worker"]);

  const { data: workerProfile, error } = await supabase
    .from("worker_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !workerProfile) {
    return {
      supabase,
      workerId: null,
      error: "Your worker profile could not be found.",
    };
  }

  return {
    supabase,
    workerId: workerProfile.id,
    error: null,
  };
}

export async function saveWorkerJob(requestId: string): Promise<SaveJobResult> {
  if (!requestId) {
    return { success: false, error: "Invalid job request." };
  }

  const { supabase, workerId, error } = await getWorkerContext();

  if (!workerId) {
    return { success: false, error: error ?? "Worker profile not found." };
  }

  // Only open requests can be saved.
  const { data: request, error: requestError } = await supabase
    .from("service_requests")
    .select("id, status")
    .eq("id", requestId)
    .in("status", ["pending", "quoted"])
    .maybeSingle();

  if (requestError || !request) {
    return {
      success: false,
      error: "This request is no longer available to save.",
    };
  }

  const { error: saveError } = await supabase.from("worker_saved_jobs").upsert(
    {
      worker_id: workerId,
      request_id: requestId,
    },
    {
      onConflict: "worker_id,request_id",
      ignoreDuplicates: true,
    },
  );

  if (saveError) {
    console.error("Save worker job error:", saveError);
    return {
      success: false,
      error: "Unable to save this job. Please try again.",
    };
  }

  revalidatePath("/dashboard/worker");

  return { success: true };
}

export async function unsaveWorkerJob(
  requestId: string,
): Promise<SaveJobResult> {
  if (!requestId) {
    return { success: false, error: "Invalid job request." };
  }

  const { supabase, workerId, error } = await getWorkerContext();

  if (!workerId) {
    return { success: false, error: error ?? "Worker profile not found." };
  }

  const { error: deleteError } = await supabase
    .from("worker_saved_jobs")
    .delete()
    .eq("worker_id", workerId)
    .eq("request_id", requestId);

  if (deleteError) {
    console.error("Unsave worker job error:", deleteError);
    return {
      success: false,
      error: "Unable to remove this saved job. Please try again.",
    };
  }

  revalidatePath("/dashboard/worker");

  return { success: true };
}
