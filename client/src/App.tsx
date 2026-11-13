import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainPage.tsx';
import {Login} from "./pages/Login.tsx";
import {Register} from "./pages/Register.tsx";
import {Home} from "./pages/Home.tsx";
import {Account} from "./pages/Account.tsx";
import {Cooking} from "./pages/Cooking.tsx";
import {SavedRecipes} from "./pages/SavedRecipes.tsx";
import {SavedRecipe} from "./pages/SavedRecipe.tsx";
import {useBootstrapUser} from "./hooks/useBootstrapUser.ts";
import {PageSpinner} from "./components/Spinner.tsx";

export function App() {
    const isReady = useBootstrapUser();
    if (!isReady) return <PageSpinner/>
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
              <Route path="account" element={<Account />} />
              <Route path="cooking" element={<Cooking />} />
              <Route path="recipes" element={<SavedRecipes />} />
              <Route path="recipes/:id" element={<SavedRecipe />} />
          </Route>

          <Route path="*" element={<div className="p-10 text-center">404 — not found</div>} />
        </Routes>
      </BrowserRouter>
  );
}