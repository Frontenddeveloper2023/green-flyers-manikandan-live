import React, { useEffect, useState } from "react";
import { getPrivacy, getPrivacyIntroduction } from "../api/manageHome";
import Loader from "../components/Loader/Loader";
import "./Login/Login.css"
import { showToast } from "../utils/toast";

const PrivacyPolicy = () => {
    const [privacy, setPrivacy] = useState([]);
    const [loading, setLoading] = useState(true);
    const [policyIntroduction, setPolicyIntroduction] =
        useState(null);
    const introId = 2;

    // ⬆️ Scroll to top
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    // 📡 Fetch privacy policy
    useEffect(() => {
        const fetchPrivacy = async () => {
            try {
                const res = await getPrivacy();

                if (res?.data?.status) {
                    const activePrivacy = res.data.data
                        .filter((p) => p.isActive)
                        .sort((a, b) => a.order - b.order);

                    setPrivacy(activePrivacy);
                }
            } catch (err) {
                console.error("Failed to load Privacy Policy", err);
            } finally {
                setLoading(false);
            }
        };

        const fetchIntroduction = async () => {
            try {
                const res = await getPrivacyIntroduction(introId);
                if (res?.data?.status) {
                    setPolicyIntroduction(res.data.data.content);
                }
            } catch (err) {
                console.error(err);
                showToast.error("Failed to load introduction ❌");
            }
        };

        fetchPrivacy();
        fetchIntroduction()
    }, []);

    if (loading) {
        return <Loader />
    }

    return (
        <div className="teams-content-wrapper">
            <div className="team-main">
                <div className="title">
                    <h2>Privacy Policy</h2>
                </div>

                <div className="title-content">
                    <p>{policyIntroduction}</p>
                </div>

                <div className="content">
                    {privacy.map((item) => (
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

export default PrivacyPolicy;
