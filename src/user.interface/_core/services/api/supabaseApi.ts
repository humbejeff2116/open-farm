import { createClient } from "@supabase/supabase-js";
import { ApiClient } from "./client";

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_KEY as string// anon key
);

export const api = new ApiClient({
    getToken: async () => {
        const { data } = await supabase.auth.getSession();
        return data.session?.access_token ?? null;
    },
});
