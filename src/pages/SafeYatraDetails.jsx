
// import { Link, useParams } from "react-router-dom";
// import places from "../data/places";
// import "./SafeYatra.css";

// function FacilityStatus({ available, detail }) {
//   return (
//     <div className="safe-yatra-facility-status">
//       <span className={available ? "is-listed" : "is-unavailable"}>
//         {available ? "Listed as available" : "Marked unavailable"}
//       </span>
//       {detail && <p>{detail}</p>}
//     </div>
//   );
// }

// function InformationCard({ title, children }) {
//   return (
//     <article className="safe-yatra-info-card">
//       <h3>{title}</h3>
//       {children}
//     </article>
//   );
// }

// export default function SafeYatraDetails() {
//   const { id } = useParams();

//   const place = places.find((item) => String(item.id) === id);

//   if (!place) {
//     return (
//       <main className="safe-yatra-page safe-yatra-detail-page">
//         <section className="safe-yatra-not-found">
//           <p className="safe-yatra-kicker">SAFE YATRA</p>
//           <h1>Destination not found.</h1>
//           <p>
//             We could not find the destination you are looking for.
//           </p>
//           <Link to="/solo-women" className="safe-yatra-back-link">
//             ← Back to Safe Yatra
//           </Link>
//         </section>
//       </main>
//     );
//   }

//   const safety = place.womenSafety || {};

//   return (
//     <main className="safe-yatra-page safe-yatra-detail-page">
//       <Link to="/solo-women" className="safe-yatra-back-link">
//         ← All destinations
//       </Link>

//       <section className="safe-yatra-detail-hero">
//         <div className="safe-yatra-detail-image">
//           <img src={place.image} alt={place.name} />
//         </div>

//         <div className="safe-yatra-detail-heading">
//           <p className="safe-yatra-kicker">SAFE YATRA DESTINATION</p>
//           <h1>{place.name}</h1>
//           <p className="safe-yatra-detail-location">{place.city}</p>

//           <p className="safe-yatra-detail-description">
//             {place.description}
//           </p>
//         </div>
//       </section>

//       <section className="safe-yatra-detail-section">
//         <div className="safe-yatra-section-heading">
//           <div>
//             <p className="safe-yatra-kicker">DESTINATION INFORMATION</p>
//             <h2>Facilities and support</h2>
//           </div>
//         </div>

//         <div className="safe-yatra-info-grid">
//           <InformationCard title="Women's toilets">
//             <FacilityStatus
//               available={safety.pinkToilets?.available}
//               detail={
//                 safety.pinkToilets?.available
//                   ? `${safety.pinkToilets.count} listed in the dataset`
//                   : "No facility is listed in the current dataset."
//               }
//             />
//           </InformationCard>

//           <InformationCard title="Police support">
//             <FacilityStatus
//               available={safety.policeSupport?.available}
//               detail={
//                 safety.policeSupport?.available
//                   ? safety.policeSupport.distance || "Distance not specified"
//                   : "No nearby support is listed in the current dataset."
//               }
//             />
//           </InformationCard>

//           <InformationCard title="Medical support">
//             <FacilityStatus
//               available={safety.medicalSupport?.available}
//               detail={
//                 safety.medicalSupport?.available
//                   ? safety.medicalSupport.distance || "Distance not specified"
//                   : "No nearby support is listed in the current dataset."
//               }
//             />
//           </InformationCard>

//           <InformationCard title="Transport">
//             <FacilityStatus
//               available={safety.transport?.available}
//               detail={
//                 safety.transport?.available
//                   ? safety.transport.type || "Transport type not specified"
//                   : "Transport availability is not listed."
//               }
//             />
//           </InformationCard>

//           <InformationCard title="Network connectivity">
//             <p className="safe-yatra-info-value">
//               {safety.network || "Information unavailable"}
//             </p>
//           </InformationCard>

//           <InformationCard title="Public lighting">
//             <p className="safe-yatra-info-value">
//               {safety.lighting || "Information unavailable"}
//             </p>
//           </InformationCard>

//           <InformationCard title="Accommodation support">
//             <FacilityStatus available={safety.safeStay} />
//           </InformationCard>

//           <InformationCard title="Sanitary facilities">
//             <FacilityStatus available={safety.sanitaryFacilities} />
//           </InformationCard>

//           <InformationCard title="Emergency support">
//             <FacilityStatus available={safety.emergencySupport} />
//             <p className="safe-yatra-small-note">
//               This is a dataset indicator, not a verified emergency
//               contact or response service.
//             </p>
//           </InformationCard>
//         </div>
//       </section>

//       <section className="safe-yatra-detail-section safe-yatra-tips-section">
//         <p className="safe-yatra-kicker">BE PREPARED</p>
//         <h2>Travel tips</h2>

//         {safety.safetyTips?.length ? (
//           <ul className="safe-yatra-tips-list">
//             {safety.safetyTips.map((tip, index) => (
//               <li key={`${index}-${tip}`}>{tip}</li>
//             ))}
//           </ul>
//         ) : (
//           <p>Destination-specific tips are not currently available.</p>
//         )}
//       </section>

//       <section className="safe-yatra-disclaimer">
//         <span className="safe-yatra-disclaimer-mark">i</span>
//         <div>
//           <h3>Important information</h3>
//           <p>
//             These details reflect the current BharatVerse dataset.
//             They may not represent present-day conditions. A facility
//             marked available is not a guarantee that it is open,
//             accessible or operational during your visit. Confirm
//             important details before travelling.
//           </p>
//         </div>
//       </section>
//     </main>
//   );
// }













import { Link, useParams } from "react-router-dom";
import places from "../data/places";
import SafeYatraMap from "../components/SafeYatraMap";
import "./SafeYatra.css";

function FacilityStatus({ available, detail }) {
  return (
    <div className="safe-yatra-facility-status">
      <span className={available ? "is-listed" : "is-unavailable"}>
        {available ? "Listed as available" : "Marked unavailable"}
      </span>
      {detail && <p>{detail}</p>}
    </div>
  );
}

function InformationCard({ title, children }) {
  return (
    <article className="safe-yatra-info-card">
      <h3>{title}</h3>
      {children}
    </article>
  );
}

export default function SafeYatraDetails() {
  const { id } = useParams();

  const place = places.find((item) => String(item.id) === id);

  if (!place) {
    return (
      <main className="safe-yatra-page safe-yatra-detail-page">
        <section className="safe-yatra-not-found">
          <p className="safe-yatra-kicker">SAFE YATRA</p>
          <h1>Destination not found.</h1>
          <p>
            We could not find the destination you are looking for.
          </p>
          <Link to="/solo-women" className="safe-yatra-back-link">
            ← Back to Safe Yatra
          </Link>
        </section>
      </main>
    );
  }

  const safety = place.womenSafety || {};

  return (
    <main className="safe-yatra-page safe-yatra-detail-page">
      <Link to="/solo-women" className="safe-yatra-back-link">
        ← All destinations
      </Link>

      <section className="safe-yatra-detail-hero">
        <div className="safe-yatra-detail-image">
          <img src={place.image} alt={place.name} />
        </div>

        <div className="safe-yatra-detail-heading">
          <p className="safe-yatra-kicker">SAFE YATRA DESTINATION</p>
          <h1>{place.name}</h1>
          <p className="safe-yatra-detail-location">{place.city}</p>

          <p className="safe-yatra-detail-description">
            {place.description}
          </p>
        </div>
      </section>

      <section className="safe-yatra-detail-section">
        <div className="safe-yatra-section-heading">
          <div>
            <p className="safe-yatra-kicker">DESTINATION INFORMATION</p>
            <h2>Facilities and support</h2>
          </div>
        </div>

        <div className="safe-yatra-info-grid">
          <InformationCard title="Women's toilets">
            <FacilityStatus
              available={safety.pinkToilets?.available}
              detail={
                safety.pinkToilets?.available
                  ? `${safety.pinkToilets.count} listed in the dataset`
                  : "No facility is listed in the current dataset."
              }
            />
          </InformationCard>

          <InformationCard title="Police support">
            <FacilityStatus
              available={safety.policeSupport?.available}
              detail={
                safety.policeSupport?.available
                  ? safety.policeSupport.distance || "Distance not specified"
                  : "No nearby support is listed in the current dataset."
              }
            />
          </InformationCard>

          <InformationCard title="Medical support">
            <FacilityStatus
              available={safety.medicalSupport?.available}
              detail={
                safety.medicalSupport?.available
                  ? safety.medicalSupport.distance || "Distance not specified"
                  : "No nearby support is listed in the current dataset."
              }
            />
          </InformationCard>

          <InformationCard title="Transport">
            <FacilityStatus
              available={safety.transport?.available}
              detail={
                safety.transport?.available
                  ? safety.transport.type || "Transport type not specified"
                  : "Transport availability is not listed."
              }
            />
          </InformationCard>

          <InformationCard title="Network connectivity">
            <p className="safe-yatra-info-value">
              {safety.network || "Information unavailable"}
            </p>
          </InformationCard>

          <InformationCard title="Public lighting">
            <p className="safe-yatra-info-value">
              {safety.lighting || "Information unavailable"}
            </p>
          </InformationCard>

          <InformationCard title="Accommodation support">
            <FacilityStatus available={safety.safeStay} />
          </InformationCard>

          <InformationCard title="Sanitary facilities">
            <FacilityStatus available={safety.sanitaryFacilities} />
          </InformationCard>

          <InformationCard title="Emergency support">
            <FacilityStatus available={safety.emergencySupport} />
            <p className="safe-yatra-small-note">
              This is a dataset indicator, not a verified emergency
              contact or response service.
            </p>
          </InformationCard>
        </div>
      </section>

      {/* Nearby facilities map */}
      <section className="safe-yatra-detail-section">
        <div className="safe-yatra-section-heading">
          <div>
            <p className="safe-yatra-kicker">EXPLORE YOUR SURROUNDINGS</p>
            <h2>Nearby facilities</h2>
          </div>
        </div>

        <SafeYatraMap
          latitude={place.lat}
          longitude={place.lng}
          destinationName={place.name}
        />
      </section>

      <section className="safe-yatra-detail-section safe-yatra-tips-section">
        <p className="safe-yatra-kicker">BE PREPARED</p>
        <h2>Travel tips</h2>

        {safety.safetyTips?.length ? (
          <ul className="safe-yatra-tips-list">
            {safety.safetyTips.map((tip, index) => (
              <li key={`${index}-${tip}`}>{tip}</li>
            ))}
          </ul>
        ) : (
          <p>Destination-specific tips are not currently available.</p>
        )}
      </section>

      <section className="safe-yatra-disclaimer">
        <span className="safe-yatra-disclaimer-mark">i</span>
        <div>
          <h3>Important information</h3>
          <p>
            These details reflect the current BharatVerse dataset.
            They may not represent present-day conditions. A facility
            marked available is not a guarantee that it is open,
            accessible or operational during your visit. Confirm
            important details before travelling.
          </p>
        </div>
      </section>
    </main>
  );
}