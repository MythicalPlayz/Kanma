import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import Header from './components/Header/Header';
import Home from './components/Home/Home';
import { LanguageProvider } from './contexts/LanguageContext';
import Footer from './components/Footer/Footer';
import E404 from './components/E404/E404';
import MovieDetails from './components/MovieDetails/MovieDetails';
import MoviesPage from './components/MoviesPage/MoviesPage';
import ShowMoviesPage from './components/ShowMoviesPage/ShowMoviesPage';
import SupportPage from './components/SupportPage/SupportPage';
import SupportPageContact from './components/SupportPageContact/SupportPageContact';
import SupportPageItem from './components/SupportPageItem/SupportPageItem';
import SupportPageFaq from './components/SupportPageFAQ/SupportPageFAQ';
import SupportPageRefund from './components/SupportPageRefund/SupportPageRefund';
import SnacksPage from './components/SnacksPage/SnacksPage';
import CinemasPage from './components/CinemasPage/CinemasPage';
import { UserProvider } from './contexts/AccountContext';
import AccountPage from './components/AccountPage/AccountPage';
import LoginComponent from './components/LoginComponent/LoginComponent';
import ProfileComponent from './components/ProfileComponent/ProfileComponent';
import RegisterComponent from './components/RegisterComponent/RegisterComponent';
import VerifyComponent from './components/VerifyComponent/VerifyComponent';
import ForgotPassComponent from './components/ForgotPassComponent/ForgotPassComponent';
import ResetPassComponent from './components/ResetPassComponent/ResetPassComponent';
import BookPage from './components/BookPage/BookPage';
import ConfirmBookingPage from './components/ConfirmBookPage/ConfirmBookPage';
import BookingsPage from './components/BookingsPage/BookingsPage';
import SelectedBookingPage from './components/SelectedBookingPage/SelectedBookingPage';
import StaffLogin from './components/StaffLogin/StaffLogin';
import StaffHome from './components/StaffHome/StaffHome';
import StaffDeskKiosk from './components/StaffDeskKiosk/StaffDeskKiosk';
import PrintTicketPage from './components/PrintTicketPage/PrintTicketPage';
import StaffScanTicket from './components/StaffScanTicket/StaffScanTicket';
import StaffManagePosters from './components/StaffManagePosters/StaffManagePosters';
import StaffManageSnacks from './components/StaffManageSnacks/StaffManageSnacks';
import StaffManageCinemas from './components/StaffManageCinemas/StaffManageCinemas';
import StaffManageMovies from './components/StaffManageMovies/StaffManageMovies';
import StaffManageShowTimes from './components/StaffManageShowTimes/StaffManageShowTimes';
import StaffManageScreens from './components/StaffManageScreens/StaffManageScreens';
import StaffManageUsers from './components/StaffManageUsers/StaffManageUsers';

function RootLayout() {
  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto">
        <Outlet/>
      </div>
      <Footer />
    </>
  );
}

function StaffLayout() {
  return (
    <>
    <link rel="icon" type="image/png" href="/FavIcon2Kanma.png" />
    <title>Staff Kanma</title>
    <div className="max-w-7xl mx-auto" dir="ltr">
      <Outlet />
    </div>
    </>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'movie/:id',
        element: <MovieDetails />,
      },
      {
        path: 'movies',
        element: <MoviesPage />,
        children: [
          {
            path: 'now-showing',
            element: <ShowMoviesPage type="nowShowing" />,
          },
          {
            path: 'coming-soon',
            element: <ShowMoviesPage type="comingSoon" />,
          },
        ],
      },
      {
        path: 'snacks',
        element: <SnacksPage />,
      },
      {
        path: 'cinemas',
        element: <CinemasPage />,
      },
      {
        path: 'support',
        element: <SupportPage />,
        children: [
          {
            "path": "contact",
            "element": <SupportPageContact />
          },
          {
            "path": "faq",
            "element": <SupportPageFaq />
          },
          {
            "path": "terms-and-conditions",
            "element": <SupportPageItem item="termsAndConditions" />
          },
          {
            "path": "terms-of-use",
            "element": <SupportPageItem item="termsOfUse" />
          },
          {
            "path": "privacy-policy",
            "element": <SupportPageItem item="privacyPolicy" />
          },
          {
            "path": "refunds",
            "element": <SupportPageRefund />
          }
        ]
      },
      {
        path: "account",
        element: <AccountPage />,
        children: [
          {
            path: "profile",
            element: <ProfileComponent />
          },
          {
            path: "register",
            element: <RegisterComponent />
          },
          {
            path: "login",
            element: <LoginComponent />
          },
          {
            path: "verify",
            element: <VerifyComponent />
          },
          {
            path: "forgot-password",
            element: <ForgotPassComponent />
          },
          {
            path: "reset-password",
            element: <ResetPassComponent />
          }
        ]
      },
      {
        path: 'account/bookings',
        element: <BookingsPage />
      },
      {
        path: 'account/bookings/:bookingId',
        element: <SelectedBookingPage />
      },
      {
        path: 'book/:movieId',
        element: <BookPage />
      },
      {
        path: 'confirm-booking/:showtimeId',
        element: <ConfirmBookingPage />
      },
      {
        path: '404',
        element: <E404 />,
      },
      {
        path: '*',
        element: <E404 />,
      },
    ],
  },
  {
    path: '/staff',
    element: <StaffLayout />,
    children: [
      {
        index: true,
        element: <StaffHome />,
      },
      {
        path: 'login',
        element: <StaffLogin />,
      },
      {
        path: 'home',
        element: <StaffHome />,
      },
      {
        path: 'kiosk',
        element: <StaffDeskKiosk />
      },
      {
        path: 'print-ticket/:code',
        element: <PrintTicketPage />
      },
      {
        path: 'scan',
        element: <StaffScanTicket />
      },
      {
        path: 'posters',
        element: <StaffManagePosters />
      },
      {
        path: 'snacks',
        element: <StaffManageSnacks />
      },
      {
        path: 'cinemas',
        element: <StaffManageCinemas />
      },
      {
        path: 'movies',
        element: <StaffManageMovies />
      },
      {
        path: 'showtimes',
        element: <StaffManageShowTimes />
      },
      {
        path: 'screens',
        element: <StaffManageScreens />
      },
      {
        path: 'users',
        element: <StaffManageUsers />
      }
    ]
  }
]);

export default function App() {
  return (
    <UserProvider>
    <LanguageProvider>
      <RouterProvider router={router} />
    </LanguageProvider>
    </UserProvider>
  );
}