import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import { Loading, ErrorMessage, Empty } from "./States";
import { Link } from "react-router-dom";

export default function UserSelector() {
    const {
        users,
        selectedUser,
        selectedUserId,
        setSelectedUserId,
        loading,
        error,
        reload
      } = useContext(UserContext);

  if (loading) {
    return <Loading label="Loading users..." />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={reload} />;
  }

  if (users.length === 0) {
    return <Empty title="No users available." />;
  }

  return (
    <div>
      <label htmlFor="user">Select account: </label>

      <select
        id="user"
        value={selectedUserId}
        onChange={(e) => setSelectedUserId(e.target.value)}
      >
        <option value="">Choose a user</option>

        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} ({user.id})
          </option>
        ))}
      </select>

      {selectedUser && (
        <div>
          <h3>{selectedUser.name}</h3>
          <p>Roles: {selectedUser.roles.join(", ")}</p>
          <p>Location: {selectedUser.location}</p>
          <Link to="/profile">My Profile</Link>
        </div>
      )}

      <details>
        <summary>Public Profiles</summary>

        <ul>
          {users.map((user) => (
            <li key={user.id}>
              <Link to={`/users/${user.id}`}>
                {user.name}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}