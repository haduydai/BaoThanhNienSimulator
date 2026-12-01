import { createBrowserRouter } from "react-router-dom";
import Layout from "./Layout.tsx";
import Home from "../pages/Home.tsx"
import Error from "./Error.tsx"
import Category from "../pages/Category.tsx";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout/>,
        errorElement: <Error/>,
        children: [
            {
                index: true,
                element: <Home/>,
            },
            {
                path: ":categorySlug",
                element: <Category />,
            },
            {
                path: ":categorySlug/:subCategorySlug",
                element: <Category />,
            },
        ],
    },
]);