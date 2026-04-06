import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import Providers from "./app/Providers";
import "./styles/theme.css";
import "./styles/global.css";

document.documentElement.lang = "he";
document.documentElement.dir = "rtl";
document.body.dir = "rtl";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Providers>
        <App />
      </Providers>
    </BrowserRouter>
  </React.StrictMode>,
);
