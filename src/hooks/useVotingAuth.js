import { useState } from "react";
import { getGoogleLoginUrl } from "@/api/votingApi";

export default function useVotingAuth() {
  const [loading] = useState(false);

  // Voting publik memakai kunci sendiri (`voting_token`) agar tidak
  // mengganggu sesi panel utama yang memakai `token`.
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("voting_token")
  );

  const login = async () => {
    localStorage.setItem("oauth_redirect", window.location.pathname);

    const res = await getGoogleLoginUrl();

    window.location.href = res.url;
  };

  const logout = () => {
    localStorage.setItem("oauth_redirect", window.location.pathname);

    localStorage.removeItem("voting_token");
    localStorage.removeItem("voting_user");

    setLoggedIn(false);
  };

  return {
    login,
    logout,
    loading,
    isLoggedIn: loggedIn,
    setLoggedIn,
  };
}
