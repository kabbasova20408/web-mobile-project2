import { useEffect, useState } from "react";
import { getUsers } from "../api/users";

export default function UserSelector() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  const selectedUser = users.find(
    (user) => user.id === selectedUserId
  );

  if (loading) {
    return <p>Loading users...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (users.length === 0) {
    return <p>No users available.</p>;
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
        </div>
      )}
    </div>
  );
}