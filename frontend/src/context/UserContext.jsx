import { createContext } from "react";
import { getUsers } from "../api/users";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAsync } from "../hooks/useAsync";

export const UserContext = createContext(null);

export function UserProvider({ children }) {
    const { data, loading, error, reload } = useAsync(getUsers, []);

    const users = data ?? [];

  const [selectedUserId, setSelectedUserId] =
  useLocalStorage("selectedUserId", "");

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
        error,
        reload
      }}
    >
      {children}
    </UserContext.Provider>
  );
}