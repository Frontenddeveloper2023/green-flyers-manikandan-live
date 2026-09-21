import React, { useState, useEffect } from "react";

// Inline SVG components to prevent Rollup from hoisting massive react-icons packs statically
const GoGoal = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

const FiTrendingUp = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const FaHandshake = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="m11 17 2 2a1 1 0 0 0 1.4 0l4-4a1 1 0 0 0 0-1.4l-2-2" />
    <path d="m13 19 2 2a1 1 0 0 0 1.4 0l4-4a1 1 0 0 0 0-1.4l-2-2" />
    <path d="M2 13a6 6 0 0 1 6-6h4" />
    <path d="M22 13a6 6 0 0 0-6-6h-4" />
    <path d="M12 7v10" />
  </svg>
);

const LuMilestone = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="M18 6H5a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h13l4-3.5L18 6Z" />
    <path d="M12 13v8" />
    <path d="M12 3v3" />
  </svg>
);

const FaLeaf = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 3.5 1 9.8a7 7 0 0 1-9 8.2Z" />
    <path d="M9 22v-4" />
  </svg>
);

const FaShieldAlt = (props) => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

// Static icons for landing page (avoid fetching full packs on initial paint)
const staticIcons = {
    GoGoal,
    FiTrendingUp,
    FaHandshake,
    LuMilestone,
    FaLeaf,
    FaShieldAlt
};

// Packs map to dynamic imports
const packMap = {
    fa: () => import("react-icons/fa"),
    fa6: () => import("react-icons/fa6"),
    md: () => import("react-icons/md"),
    io: () => import("react-icons/io5"),
    io5: () => import("react-icons/io5"),
    gi: () => import("react-icons/gi"),
    ai: () => import("react-icons/ai"),
    bi: () => import("react-icons/bi"),
    bs: () => import("react-icons/bs"),
    fi: () => import("react-icons/fi"),
    ri: () => import("react-icons/ri"),
    tb: () => import("react-icons/tb"),
    gr: () => import("react-icons/gr"),
    si: () => import("react-icons/si"),
    pi: () => import("react-icons/pi"),
    lu: () => import("react-icons/lu"),
    im: () => import("react-icons/im"),
    go: () => import("react-icons/go"),
    vsc: () => import("react-icons/vsc"),
    tfi: () => import("react-icons/tfi"),
    sl: () => import("react-icons/sl"),
    cg: () => import("react-icons/cg"),
};

// Helper to guess pack from name (e.g. FaUser -> fa)
const getPackName = (name) => {
    if (!name) return null;
    if (name.startsWith("Fa6")) return "fa6";
    if (name.startsWith("Fa")) return "fa";
    if (name.startsWith("Md")) return "md";
    if (name.startsWith("Io")) return "io5";
    if (name.startsWith("Gi")) return "gi";
    if (name.startsWith("Ai")) return "ai";
    if (name.startsWith("Bi")) return "bi";
    if (name.startsWith("Bs")) return "bs";
    if (name.startsWith("Fi")) return "fi";
    if (name.startsWith("Ri")) return "ri";
    if (name.startsWith("Tb")) return "tb";
    if (name.startsWith("Gr")) return "gr";
    if (name.startsWith("Si")) return "si";
    if (name.startsWith("Pi")) return "pi";
    if (name.startsWith("Lu")) return "lu";
    if (name.startsWith("Im")) return "im";
    if (name.startsWith("Go")) return "go";
    if (name.startsWith("Vsc")) return "vsc";
    if (name.startsWith("Tfi")) return "tfi";
    if (name.startsWith("Sl")) return "sl";
    if (name.startsWith("Cg")) return "cg";

    return null;
};

export default function DynamicIcon({ name, ...props }) {
    const [IconComponent, setIconComponent] = useState(null);

    useEffect(() => {
        if (!name) return;

        if (staticIcons[name]) {
            setIconComponent(() => staticIcons[name]);
            return;
        }

        const pack = getPackName(name);

        if (pack && packMap[pack]) {
            // Dynamically import the chunk
            packMap[pack]()
                .then((module) => {
                    if (module[name]) {
                        setIconComponent(() => module[name]);
                    } else {
                        console.warn(`Icon "${name}" not found in pack "${pack}"`);
                    }
                })
                .catch((err) => {
                    console.error(`Failed to load icon pack "${pack}"`, err);
                });
        }
    }, [name]);

    if (!IconComponent) {
        return null; // or return a Skeleton / placeholder?
    }

    return <IconComponent {...props} />;
}
