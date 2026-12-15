"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

import type { WorkerProfileActionState } from "@/lib/actions/worker-profile";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadWorkerAvatar(
  _previousState: WorkerProfileActionState,
  formData: FormData,
): Promise<WorkerProfileActionState> {
  const { user } = await requireRole(["worker"]);
  const supabase = await createClient();

  const file = formData.get("avatar");

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please select a profile picture." };
  }

  if (!ALLOWED_IMAGE_TYPES[file.type]) {
    return {
      error: "Please upload a JPG, PNG or WebP image.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      error: "Your profile picture cannot exceed 5 MB.",
    };
  }

  const extension = ALLOWED_IMAGE_TYPES[file.type];
  const filePath = `${user.id}/${randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error("Worker avatar upload error:", uploadError);

    return {
      error: "Unable to upload your profile picture. Please try again.",
    };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(filePath);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: publicUrl })
    .eq("id", user.id);

  if (updateError) {
    console.error("Worker avatar profile update error:", updateError);

    // Remove the newly uploaded file if the profile update fails.
    const { error: cleanupError } = await supabase.storage
      .from("avatars")
      .remove([filePath]);

    if (cleanupError) {
      console.error("Worker avatar cleanup error:", cleanupError);
    }

    return {
      error:
        "Your picture was uploaded but could not be saved to your profile.",
    };
  }

  revalidatePath("/dashboard/worker/personal-information");
  revalidatePath("/dashboard/worker/profile");
  revalidatePath("/dashboard/worker");

  return {
    success: "Your profile picture has been updated successfully.",
  };
}
