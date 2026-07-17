import { useEffect, useState } from "react";
import Focus8WAPI from "../utility/Fclient";
// import { API_ENDPOINTS } from "./apiConfig";

// Custom hook
export const useGetGlobalValue = () => {
  const [response, setResponse] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [loginId, setLoginId] = useState(null);
  const [userName, setUserName] = useState(null);
  const [companyId, setCompanyId] = useState(null);
  const [iRequestId, setIRequestId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [roleId, setRoleId] = useState(null);
  const [companyAccountingDate, setCompanyAccountingDate] = useState(null);

  useEffect(() => {
    // We attach the callback to the window object because Focus8WAPI.getGlobalValue()
    // expects to find and call this function globally. Using let/const/var would scope
    // the function locally to this hook, making it inaccessible to the external API call.
    // This creates a global callback that can be invoked from anywhere in the application.
    window.globalResponse = res => {
      console.log("globalResponse", res);
      setResponse(res); // This contains the full response object
      setSessionId(res.data.SessionId);
      setLoginId(res.data.LoginId);
      setUserName(res.data.UserName);
      setCompanyId(res.data.CompanyId);
      setIRequestId(res.data.iRequestId);
      setCompanyAccountingDate(res.data.AccountingDate);
      setIsLoading(false);
    };

    Focus8WAPI.getGlobalValue("globalResponse", "*", Date.now());

    // Clean up by removing the global callback when the component unmounts
    // to prevent memory leaks and callback conflicts
    return () => {
      delete window.globalResponse;
    };
  }, []);



  return {
    response,
    sessionId,
    loginId,
    userName,
    companyId,
    iRequestId,
    isLoading,
    roleId,
    companyAccountingDate,
  };
};
