import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("dashboard", "routes/Dashboard.jsx"),
  route("compare", "routes/Compare.jsx"),
  route("sites/:id", "routes/SiteDetail.jsx"),
] satisfies RouteConfig;
