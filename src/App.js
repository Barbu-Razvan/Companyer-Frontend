import "globals/css/globals.css"

import { createContext, useContext, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from 'pages/layout';
import Error404 from 'pages/error404';
import ScrollToTop from "globals/components/scroll-to-top";

import LoginPage from "pages/login";
import ManageCompanies from "pages/manage-companies";
import LoadingPage from "pages/loading";
import RegisterPage from "pages/register";
import ManageUsers from "pages/manage-users";

const companiesContext = createContext();
export const useCompanies = () => useContext(companiesContext);
const usersContext = createContext();
export const useUsers = () => useContext(usersContext);
const authContext = createContext();
export const useAuth = () => useContext(authContext);

function App() {
  // initializare variabile loading si eroare
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFakeLoading, setIsFakeLoading] = useState(true);
  useEffect(() => { setTimeout(() => { setIsFakeLoading(false) }, 2000); }, [])



  // initializare auth
  const token = localStorage.auth_token || null;
  const setToken = (token) => { localStorage.auth_token = token };
  const [user, setUser] = useState(null);



  // initializare companii si useri
  const [companyList, setCompanyList] = useState([]);
  const [userList, setUserList] = useState([]);

  useEffect(() => {
    if(companyList?.length) return;
    const fetchCompanies = async () => {
      try {
        const res = await fetch("/api/get-companies", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
          }
        });

        if (res.status == 403) {
          setToken("");
          setUser(null);
          setIsLoading(false);
        }
        else {
          const data = await res.json();
          if (!data.error) {
            setCompanyList(data.companies || []);
            fetchUser();
          }
          else {
            console.error("API error:", data.message);
            setIsError(true);
          }
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setIsError(true);
      }
    };
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/get-user", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
          }
        });

        if (res.status == 403) {
          setToken("");
          setUser(null);
          setIsLoading(false);
        }
        else {
          const data = await res.json();
          if (!data.error) {
            setUser({ username: data.username, role: data.role });
            setUserList(data.users || []);
            setIsLoading(false);
          }
          else {
            console.error("API error:", data.message);
            setIsError(true);
          }
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setIsError(true);
      }
    };

    fetchCompanies();
  }, [user]);



  if (isError) return <h1>ERROR</h1>;
  if (isLoading || isFakeLoading) return <LoadingPage />;
  else return (
    <companiesContext.Provider value={{ companyList, setCompanyList }}>
      <usersContext.Provider value={{ userList, setUserList }}>
        <authContext.Provider value={{ token, setToken, user, setUser }}>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<ManageCompanies />} />
                <Route path="/users" element={<ManageUsers />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="*" element={<Error404 />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </authContext.Provider>
      </usersContext.Provider>
    </companiesContext.Provider>
  );
}

export default App;
