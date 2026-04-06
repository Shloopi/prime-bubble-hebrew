import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import Providers from "../app/Providers";

export function renderWithProviders(ui, { route = "/" } = {}) {
  return render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Providers>{ui}</Providers>
    </MemoryRouter>,
  );
}
