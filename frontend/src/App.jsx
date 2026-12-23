import { Routes, Route } from 'react-router-dom';
import UserSelector from "./components/UserSelector";

export default function App() {
  return (
    <>
      <UserSelector />

      <Routes>
        <Route path="/" element={<h1>Discover (TODO)</h1>} />
      </Routes>
    </>
  );
}