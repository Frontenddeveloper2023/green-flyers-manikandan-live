import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { linkedInLogin } from "...../ReduxuserService";
import Loader from "./Loader/Loader";
import { getCta1Prefix } from "../utils/prefixHelper";

const LinkedInCallback = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const error = params.get("error");




        if (error) {
            console.error("LinkedIn error:", error);
            navigate(`/${getCta1Prefix()}/login`);
            return;
        }

        if (!code) {
            navigate(`/${getCta1Prefix()}/login`);
            return;
        }

        linkedInLogin({ code })
            .then((res) => {
                // server should set auth cookie; no token stored client-side
                navigate(`/${getCta1Prefix()}/dashboard`);
            })
            .catch((err) => {
                console.error("LinkedIn login error:", err);
                navigate(`/${getCta1Prefix()}/login`);
            });
    }, []);

    return <Loader />;
};

export default LinkedInCallback;
