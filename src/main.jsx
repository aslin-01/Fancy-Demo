import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/jost/600.css";
import "@fontsource/jost/700.css";
import "@fontsource/jost/800.css";
import App from "./App.jsx";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
const renderApp = () =>
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

if (document.fonts && document.fonts.load) {
  const preloadFonts = Promise.allSettled([
    document.fonts.load('400 1em "Jost"'),
    document.fonts.load('500 1em "Jost"'),
    document.fonts.load('700 1em "Jost"'),
    document.fonts.load('600 1em "Cormorant Garamond"'),
    document.fonts.load('400 1em "Great Vibes"'),
  ]);
  Promise.race([
    preloadFonts,
    new Promise((resolve) => setTimeout(resolve, 600)),
  ]).then(renderApp);
} else {
  renderApp();
}
