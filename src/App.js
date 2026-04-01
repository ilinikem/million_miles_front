import { Route, Routes } from "react-router-dom";
import { Shell } from "./layout/Shell";
import { Catalog } from "./pages/Catalog/Catalog";
import { ListingPage } from "./pages/ListingPage/ListingPage";

function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/listing/:id" element={<ListingPage />} />
        <Route
          path="*"
          element={
            <div style={{ padding: "2rem 1.25rem", maxWidth: 720, margin: "0 auto" }}>
              <h1 style={{ marginTop: 0 }}>Страница не найдена</h1>
              <a href="/" style={{ color: "var(--accent)" }}>
                В каталог
              </a>
            </div>
          }
        />
      </Routes>
    </Shell>
  );
}

export default App;
