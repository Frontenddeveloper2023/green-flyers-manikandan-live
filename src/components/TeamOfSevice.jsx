import React, { useEffect, useState } from "react";
import { getTeam, getTeamIntroduction } from "../api/manageHome";
import Loader from "../components/Loader/Loader";
import "./Login/Login.css"
import { showToast } from "../utils/toast";


const TermsOfService = () => {
    const [terms, setTerms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [teamsIntroduction, setTeamsIntroduction] = useState("");
    const [introId, setIntroId] = useState(1);

    // ⬅️ Scroll to Top
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    // 📡 Fetch Terms from API
    useEffect(() => {
        const fetchTerms = async () => {
            try {
                const res = await getTeam();

                if (res?.data?.status) {
                    const activeTerms = res.data.data
                        .filter((t) => t.isActive)
                        .sort((a, b) => a.order - b.order);

                    setTerms(activeTerms);
                }
            } catch (err) {
                console.error("Failed to load Terms of Service", err);
            } finally {
                setLoading(false);
            }
        };

        const fetchIntroduction = async () => {
            try {
                const res = await getTeamIntroduction(introId);

                if (res?.data?.status) {
                    setTeamsIntroduction(res.data.data.content);
                }
            } catch (err) {
                console.error(err);
                showToast.error("Failed to load introduction ❌");
            }
        };


        fetchTerms();
        fetchIntroduction();
    }, []);

    if (loading) {
        return <Loader/>
    }

    return (
        <div className="teams-content-wrapper">
            <div className="team-main">
                <div className="title">
                    <h2>Terms of Service</h2>
                </div>

                <div className="title-content">
                    <p>{teamsIntroduction}</p>
                </div>

                <div className="content">
                    {terms.map((item) => (
                        <div key={item.id} className="mb-6">
                            <h5 className="text-xl font-semibold mb-2">
                                {item.title}
                            </h5>

                            <ul className="list-disc pl-5">
                                {Array.isArray(item.content) &&
                                    item.content.map((text, i) => (
                                        <li
                                            key={i}
                                            className="text-gray-700 mb-2"
                                        >
                                            {text}
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
