// import { Link } from "react-router-dom";

// export default function ArtisanCard({ artisan }) {
//   return (
//     <Link
//       to={`/artisan/${artisan.id}`}
//       className="artisan-card"
//     >
//       <div className="artisan-image">
//         <img
//           src={artisan.image}
//           alt={artisan.name}
//           onError={(event) => {
//             event.currentTarget.onerror = null;
//             event.currentTarget.src =
//               "https://placehold.co/600x400?text=BharatVerse+Artisan";
//           }}
//         />
//       </div>

//       <div className="artisan-card-content">
//         <p className="artisan-craft">
//           {artisan.craft}
//         </p>

//         <h3>{artisan.name}</h3>

//         <p className="artisan-location">
//           📍 {artisan.city}
//         </p>

//         {artisan.experience && (
//           <p className="artisan-experience">
//             {artisan.experience}
//             {artisan.experience !== "Experience not specified"
//               ? " of experience"
//               : ""}
//           </p>
//         )}

//         <p className="artisan-description">
//           {artisan.description ||
//             artisan.story ||
//             "Discover this artisan's traditional craft."}
//         </p>

//         <div className="artisan-footer">
//           <span>{artisan.speciality}</span>

//           <span className="explore-link">
//             View Story →
//           </span>
//         </div>
//       </div>
//     </Link>
//   );
// }








import { Link } from "react-router-dom";

export default function ArtisanCard({ artisan }) {
  return (
    <Link
      to={`/artisan/${artisan.id}`}
      className="artisan-card"
    >
      <div className="artisan-image">
        <img
          src={artisan.image}
          alt={artisan.name}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://placehold.co/600x400?text=BharatVerse+Artisan";
          }}
        />
      </div>

      <div className="artisan-card-content">
        <p className="artisan-craft">{artisan.craft}</p>

        <h3>{artisan.name}</h3>

        <p className="artisan-location">
          📍 {artisan.city}
        </p>

        {artisan.experience && (
          <p className="artisan-experience">
            {artisan.experience}
          </p>
        )}

        <p className="artisan-description">
          {artisan.description ||
            artisan.story ||
            "Discover this artisan's traditional craft."}
        </p>

        <div className="artisan-footer">
          <span>{artisan.speciality}</span>
          <span className="explore-link">View Story →</span>
        </div>
      </div>
    </Link>
  );
}
