// hooks/useAuthFetch.ts
import { useAuth } from "@/contexts/AuthContext";

export function useAuthFetch() {
  const { token, logout } = useAuth();

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const headers = {
      ...options.headers,
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    // centralized 401 handling
    if (response.status === 401) {
      logout(); // logs out + redirects to login
      throw new Error("Unauthorized");
    }

    // handle other errors
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      let message = `HTTP error ${response.status}`;
      try {
        const data = JSON.parse(text);
        message = data.message || message;
      } catch {}
      throw new Error(message);
    }

    // return full Response object so existing API calls stay compatible
    return response;
  };

  return authFetch;
}
