import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router-dom";
import { routes } from "./routes/routes.tsx";
import { ThemeProvider as MaterialThemeProvider } from "@material-tailwind/react";
import { AppThemeProvider } from "./context/AppThemeContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppThemeProvider>
      <MaterialThemeProvider>
        <RouterProvider router={routes} />
      </MaterialThemeProvider>
    </AppThemeProvider>
  </StrictMode>
);
