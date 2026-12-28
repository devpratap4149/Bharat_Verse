
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { supabase } from "../services/supabase";

export default function ProtectedRoute({ children }) {
  const { user, loading: authLoading } = useAuth();

  const [checkingRole, setCheckingRole] = useState(true);
  const [isArtisan, setIsArtisan] = useState(false);

  useEffect(() => {
    let active = true;

    const checkArtisanProfile = async () => {
      if (authLoading) return;

      if (!user) {
        if (active) {
          setIsArtisan(false);
          setCheckingRole(false);
        }
        return;
      }

      setCheckingRole(true);

      const { data, error } = await supabase
        .from("artisan_profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Could not verify artisan access:", error.message);
        setIsArtisan(false);
      } else {
        setIsArtisan(Boolean(data));
      }

      setCheckingRole(false);
    };

    checkArtisanProfile();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  if (authLoading || checkingRole) {
    return <p style={{ textAlign: "center", padding: "40px" }}>
      Checking your account...
    </p>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (!isArtisan) {
    return <Navigate to="/explore" replace />;
  }

  return children;
}
