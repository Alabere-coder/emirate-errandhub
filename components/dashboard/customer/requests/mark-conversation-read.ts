"use server";

import { createClient } from "@/lib/supabase/server";

export async function markConversationRead(conversationId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false };
  }

  const { error } = await supabase
    .from("conversation_participants")
    .update({
      last_read_at: new Date().toISOString(),
    })
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Mark conversation as read error:", error);
    return { success: false };
  }

  return { success: true };
}
