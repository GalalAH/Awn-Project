import { restore } from "./session"
import Profile from './Profile'
import DonationsPage, { Dashboard } from './Donations/DonationsPage';
import ReactDOM from 'react-dom/client';
import App from './App';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { AllData } from './Data/AllData';
import AllCart from './Cart/AllCart';
import AboutPage from './About/AboutPage';
import VolunteersPage from './Volunteers/VolunteersPage';
import ContactPage from './Contact/ContactPage';
import HowItWorksPage from './How it Works/HowItWorksPage';
import RegisterationPage, { Protected } from './Registeration/RegisterationPage';

const router = createBrowserRouter(
    [
        { path: "/profile", element: <Protected><Profile /></Protected> },
        { path: "/donations", element: <Protected><DonationsPage /></Protected> },
        { path: "/dashboard", element: <Protected><Dashboard /></Protected> },
        { path: '/admin/dashboard', element: <Protected admin><Dashboard admin /></Protected> },
        { path: '/login', element: <RegisterationPage key="login" /> },
        { path: '/register', element: <RegisterationPage key="register" /> },
        {
            path: "/",
            element: <App />
        },
        {
            path: "cart",
            element: <AllCart/>
        },
        {
            path: "about",
            element: <AboutPage/>
        },
        {
            path: "how",
            element: <HowItWorksPage/>
        },
        {
            path: "volunteers",
            element: <VolunteersPage/>
        },
        {
            path: "contact",
            element: <ContactPage/>
        },
        {
            path: "registeration",
            element: <RegisterationPage/>
        },
    ]
);

const root = ReactDOM.createRoot(document.getElementById('root'));
restore().then(() => root.render(
    <AllData>
        <RouterProvider router={router} />
    </AllData>
));
