import { useParams } from "react-router-dom";
import { getPublicProfile } from "../api/users";
import { useAsync } from "../hooks/useAsync";
import { Loading, ErrorMessage } from "../components/States";

export default function PublicProfile() {
  const { userId } = useParams();

  return <PublicProfileDetails key={userId} userId={userId} />;
}

function PublicProfileDetails({ userId }) {
  const { data, loading, error, reload } = useAsync(
    () => getPublicProfile(userId),
    [userId]
  );

  if (loading) {
    return <Loading label="Loading profile..." />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={reload} />;
  }

  const isProvider = data.roles.includes("provider");

  return (
    <main>
      <h1>Public Profile</h1>

      <h2>{data.name}</h2>

      <p>Roles: {data.roles.join(", ")}</p>
      <p>Location: {data.location || "Not provided"}</p>
      <p>Bio: {data.bio || "No bio available"}</p>

      {isProvider && (
        <section>
          <h2>Business Information</h2>

          <p>
            Business Name:{" "}
            {data.attributes?.businessName || "Not provided"}
          </p>

          <p>
            Business Address:{" "}
            {data.attributes?.businessAddress || "Not provided"}
          </p>

          <p>
            Business Type:{" "}
            {data.attributes?.businessType || "Not provided"}
          </p>

          <p>
            Opening Hours:{" "}
            {data.attributes?.openingHours || "Not provided"}
          </p>
        </section>
      )}
    </main>
  );
}