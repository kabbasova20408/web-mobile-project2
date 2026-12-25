import { useContext, useState } from "react";
import { UserContext } from "../context/UserContext";
import { getMyProfile, updateMyProfile } from "../api/users";
import { useAsync } from "../hooks/useAsync";
import { Loading, ErrorMessage, Empty } from "../components/States";

export default function MyProfile() {
  const { selectedUser, loading, error } = useContext(UserContext);

  if (!selectedUser && (loading || error)) {
    return null;
  }

  if (!selectedUser) {
    return <Empty title="Please select an account." />;
  }

  return (
    <ProfileDetails
      key={selectedUser.id}
      userId={selectedUser.id}
    />
  );
}

function ProfileDetails({ userId }) {
  const { data, loading, error, reload } = useAsync(
    () => getMyProfile(userId),
    [userId]
  );

  if (loading) {
    return <Loading label="Loading profile..." />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={reload} />;
  }

  return <ProfileForm user={data} />;
}

function ProfileForm({ user }) {
  const { reload } = useContext(UserContext);

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [location, setLocation] = useState(user.location ?? "");

  const [businessName, setBusinessName] = useState(
    user.attributes?.businessName ?? ""
  );

  const [businessAddress, setBusinessAddress] = useState(
    user.attributes?.businessAddress ?? ""
  );

  const [businessType, setBusinessType] = useState(
    user.attributes?.businessType ?? ""
  );

  const [openingHours, setOpeningHours] = useState(
    user.attributes?.openingHours ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isProvider = user.roles.includes("provider");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    const profileData = {
      name: name.trim(),
      bio: bio.trim(),
      location: location.trim()
    };

    if (isProvider) {
      profileData.attributes = {
        businessName: businessName.trim(),
        businessAddress: businessAddress.trim(),
        businessType: businessType.trim(),
        openingHours: openingHours.trim()
      };
    }

    try {
      setSaving(true);

      await updateMyProfile(user.id, profileData);

      setSuccess("Profile updated successfully.");
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>My Profile</h1>

      <p>Email: {user.email}</p>
      <p>Roles: {user.roles.join(", ")}</p>

      <form onSubmit={handleSubmit} onChange={() => setSuccess("")}>
        <fieldset disabled={saving}>
          <legend>Personal information</legend>

          <div>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
            />
          </div>

          <div>
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={2000}
            />
          </div>

          <div>
            <label htmlFor="location">Location</label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={2000}
            />
          </div>

          {isProvider && (
            <>
              <h2>Business Information</h2>

              <div>
                <label htmlFor="businessName">Business Name</label>
                <input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  maxLength={2000}
                />
              </div>

              <div>
                <label htmlFor="businessAddress">
                  Business Address
                </label>
                <input
                  id="businessAddress"
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  maxLength={2000}
                />
              </div>

              <div>
                <label htmlFor="businessType">Business Type</label>
                <input
                  id="businessType"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  maxLength={2000}
                />
              </div>

              <div>
                <label htmlFor="openingHours">Opening Hours</label>
                <input
                  id="openingHours"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  maxLength={2000}
                />
              </div>
            </>
          )}

          <button type="submit">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}

        {success && (
          <p className="success" role="status">{success}</p>
        )}
      </form>
    </main>
  );
}