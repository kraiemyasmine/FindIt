import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import AnnouncementDetail from "./pages/AnnouncementDetail.jsx";
import MyAnnouncements from "./pages/MyAnnouncements.jsx";
import PublishPage from "./pages/PublishPage.jsx";
import Messages from "./pages/Messages.jsx";
import Profile from "./pages/Profile.jsx";
import Conversation from "./pages/Conversation.jsx";
import NotFound from "./pages/NotFound.jsx";
import AuthPage from "./pages/AuthPage.jsx";

// Toutes les pages du site sont déclarées ici.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/annonces/:id" element={<AnnouncementDetail />} />
        <Route path="/mes-annonces" element={<MyAnnouncements />} />
        <Route path="/messages" element={<Messages />} />
        <Route
          path="/messages/:announcementId/:otherId"
          element={<Conversation />}
        />
        <Route path="/profil" element={<Profile />} />
        <Route path="/publier" element={<PublishPage />} />
        <Route path="/modifier/:id" element={<PublishPage />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/connexion" element={<AuthPage />} />
      </Route>
    </Routes>
  );
}
