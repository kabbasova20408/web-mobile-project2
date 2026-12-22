import { createContext, useState, useEffect } from "react";
import { getUsers } from "../api/users";

export const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedUserId, setSelectedUserId] = useState(
    () => localStorage.getItem("selectedUserId") || ""
  );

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

  useEffect(() => {
    if (selectedUserId) {
      localStorage.setItem("selectedUserId", selectedUserId);
    } else {
      localStorage.removeItem("selectedUserId");
    }
  }, [selectedUserId]);

  const selectedUser = users.find(
    (user) => user.id === selectedUserId
  );

  return (
    <UserContext.Provider
      value={{
        users,
        selectedUser,
        selectedUserId,
        setSelectedUserId,
        loading,
        error
      }}
    >
      {children}
    </UserContext.Provider>
  );
}