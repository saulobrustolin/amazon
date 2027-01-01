import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LoginPage } from "./pages/login";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import Dashboard from "./pages/dashboard";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/query-client";
import { Products } from "./pages/products/products";
import { Orders } from "./pages/orders/orders";
import { Toaster } from "@/components/ui/toast";
import { Payments } from "./pages/payments/payments";
import { Notifications } from "./pages/notifications/notifications";
import { Calculator } from "./pages/calculator/calculator";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />

              <Route path="products">
                <Route index element={<Products />} />
              </Route>

              <Route path="orders">
                <Route index element={<Orders />} />
              </Route>

              <Route path="payments">
                <Route index element={<Payments />} />
              </Route>

              <Route path="notifications">
                <Route index element={<Notifications />} />
              </Route>

              <Route path="calculator">
                <Route index element={<Calculator />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
