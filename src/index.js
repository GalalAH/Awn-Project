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
import RegisterationPage from './Registeration/RegisterationPage';

const router = createBrowserRouter(
    [
        { path: "/donations", element: <DonationsPage /> },
        { path: "/dashboard", element: <Dashboard /> },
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
root.render(
    <AllData>
        <RouterProvider router={router} />
    </AllData>
);
