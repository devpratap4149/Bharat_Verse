// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";
// import logo from "../assets/bharatverse-logo.png";
// import "./Navbar.css";

// export default function Navbar() {
//   const { user, accountType, loading, signOut } = useAuth();
//   const navigate = useNavigate();

//   const handleLogout = async () => {
//     const { error } = await signOut();

//     if (error) {
//       console.error("Logout failed:", error.message);
//       return;
//     }

//     navigate("/", { replace: true });
//   };

//   const displayName =
//     user?.user_metadata?.full_name ||
//     user?.email ||
//     "My Account";

//   return (
//     <nav className="navbar">
//       <Link to="/" className="navbar-logo">
//         <img src={logo} alt="BharatVerse" />
//       </Link>

//       <div className="navbar-links">
//         <Link to="/explore">Explore</Link>
//         <Link to="/artisans">Artisans</Link>

//         {!loading && (
//           <>
//             {user && accountType === "artisan" ? (
//               <Link to="/artisan-studio">
//                 Artisan Studio
//               </Link>
//             ) : user ? (
//               <Link to="/signup" className="navbar-signup">
//                 Become a Seller
//               </Link>
//             ) : null}
//           </>
//         )}

//         <Link to="/ai-guide">AI Guide</Link>
//         <Link to="/solo-women">Safe Yatra</Link>
//         <Link to="/about">About</Link>

//         {!loading && (
//           <>
//             {user ? (
//               <>
//                 <span className="navbar-user" title={displayName}>
//                   {displayName}
//                 </span>

//                 <button
//                   type="button"
//                   className="navbar-logout"
//                   onClick={handleLogout}
//                 >
//                   Logout
//                 </button>
//               </>
//             ) : (
//               <Link to="/signup" className="navbar-signup">
//                 Signup
//               </Link>
//             )}
//           </>
//         )}

//         <Link to="/favorites">Favorites</Link>
//       </div>
//     </nav>
//   );
// }











import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/bharatverse-logo.png";
import "./Navbar.css";

export default function Navbar() {
  const { user, accountType, loading, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }

    navigate("/", { replace: true });
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email ||
    "My Account";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <img src={logo} alt="BharatVerse" />
      </Link>

      <div className="navbar-links">
        <Link to="/explore">Explore</Link>
        <Link to="/artisans">Artisans</Link>

        {!loading && (
          <>
            {user && accountType === "artisan" ? (
              <Link to="/artisan-studio">
                Artisan Studio
              </Link>
            ) : user ? (
              <Link to="/signup" className="navbar-signup">
                Become a Seller
              </Link>
            ) : null}
          </>
        )}

        <Link to="/ai-guide">AI Guide</Link>
        <Link to="/safe-yatra">Safe Yatra</Link>
        <Link to="/about">About</Link>

        {!loading && (
          <>
            {user ? (
              <>
                <span className="navbar-user" title={displayName}>
                  {displayName}
                </span>

                <button
                  type="button"
                  className="navbar-logout"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/signup" className="navbar-signup">
                Signup
              </Link>
            )}
          </>
        )}

        <Link to="/favorites">Favorites</Link>
      </div>
    </nav>
  );
}
