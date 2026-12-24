import React, { useState, useEffect } from "react";

// Inline SVG components for landing page (instant paint, zero network requests)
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

const staticIcons = {
  GoGoal,
  FiTrendingUp,
  FaHandshake,
  LuMilestone,
  FaLeaf,
  FaShieldAlt,
};

// Maps react-icons prefixes -> candidate Iconify collections (tries in order if one misses)
const prefixToIconify = [
  ["Fa6", ["fa6-solid", "fa6-regular", "fa6-brands"]],
  ["Vsc", ["codicon"]],
  ["Tfi", ["themify"]],
  ["Io5", ["ion"]],
  ["Fa", ["fa-solid", "fa", "fa6-solid", "fa-regular", "fa-brands"]],
  ["Md", ["mdi", "ic"]],
  ["Io", ["ion"]],
  ["Gi", ["game-icons"]],
  ["Ai", ["ant-design"]],
  ["Bi", ["bx"]],
  ["Bs", ["bi"]],
  ["Fi", ["lucide", "fe"]],
  ["Ri", ["ri"]],
  ["Tb", ["tabler"]],
  ["Gr", ["grommet-icons"]],
  ["Si", ["simple-icons"]],
  ["Pi", ["ph"]],
  ["Lu", ["lucide"]],
  ["Im", ["icomoon-free"]],
  ["Go", ["octicon"]],
  ["Sl", ["simple-line-icons"]],
  ["Cg", ["gg"]],
  ["Ci", ["circum"]],
  ["Di", ["devicon", "devicon-plain"]],
  ["Fc", ["flat-color-icons"]],
  ["Hi2", ["heroicons"]],
  ["Hi", ["heroicons-outline", "heroicons-solid", "heroicons"]],
  ["Lia", ["la"]],
  ["Rx", ["radix-icons"]],
  ["Ti", ["typcn"]],
  ["Wi", ["wi"]],
];

const toKebabCase = (str) =>
  str
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();

/**
 * Generates candidate Iconify SVG URLs for either:
 *  - Iconify format: "mdi:leaf", "fa:leaf", "lucide:plane"
 *  - Legacy react-icons format: "FaLeaf", "MdHome", "IoAirplane", "FaRegHeart"
 */
export const resolveIconifyUrls = (name) => {
  if (!name || typeof name !== "string") return [];
  const trimmed = name.trim();
  if (!trimmed) return [];

  // Direct Iconify "prefix:icon" format
  if (trimmed.includes(":")) {
    const [prefix, icon] = trimmed.split(":");
    if (!prefix || !icon) return [];
    return [
      `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(icon)}.svg`,
    ];
  }

  // Legacy react-icons PascalCase name
  for (const [prefix, collections] of prefixToIconify) {
    if (trimmed.startsWith(prefix) && trimmed.length > prefix.length) {
      let rest = trimmed.slice(prefix.length);
      // Handle FaReg* / MdOutline* prefixes gracefully
      const strippedOutline = rest.replace(/^Outline/, "");
      const strippedReg = rest.replace(/^Reg/, "");
      const kebab = toKebabCase(rest);
      const kebabWithDigitHyphen = kebab.replace(/([a-z])(\d)/g, "$1-$2");
      const slugSet = new Set([
        kebab,
        kebabWithDigitHyphen,
        toKebabCase(strippedOutline),
        toKebabCase(strippedReg),
      ]);

      // Ant Design naming: AiFillAlert -> alert-filled, AiOutlineAlert -> alert-outlined, AiTwotoneAlert -> alert-twotone
      if (prefix === "Ai") {
        if (rest.startsWith("Fill")) slugSet.add(`${toKebabCase(rest.slice(4))}-filled`);
        if (rest.startsWith("Outline")) slugSet.add(`${toKebabCase(rest.slice(7))}-outlined`);
        if (rest.startsWith("Twotone")) slugSet.add(`${toKebabCase(rest.slice(7))}-twotone`);
      }

      // BoxIcons naming: BiSolidAlarm -> bxs-alarm, BiLogoGithub -> bxl-github, BiAlarm -> bx-alarm
      if (prefix === "Bi") {
        if (rest.startsWith("Solid")) slugSet.add(`bxs-${toKebabCase(rest.slice(5))}`);
        else if (rest.startsWith("Logo")) slugSet.add(`bxl-${toKebabCase(rest.slice(4))}`);
        else slugSet.add(`bx-${kebab}`);
      }

      // Remix / Tabler / Heroicons suffix variations
      if (prefix === "Ri") {
        slugSet.add(kebab);
      }

      const slugs = Array.from(slugSet).filter(Boolean);

      const urls = [];
      for (const collection of collections) {
        for (const slug of slugs) {
          urls.push(`https://api.iconify.design/${collection}/${slug}.svg`);
        }
      }
      return urls;
    }
  }

  return [];
};

export const resolveIconifyUrl = (name) => resolveIconifyUrls(name)[0] || null;

// In-memory cache so each icon is fetched at most ONCE per session
const svgCache = new Map();
const pendingCache = new Map();

const fetchIconSvg = async (name) => {
  if (svgCache.has(name)) return svgCache.get(name);
  if (pendingCache.has(name)) return pendingCache.get(name);

  const promise = (async () => {
    const urls = resolveIconifyUrls(name);
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const text = await res.text();
        if (text && text.includes("<svg")) {
          // Ensure SVG inherits parent text color cleanly
          const normalized = text
            .replace(/width="[^"]*"/, 'width="100%"')
            .replace(/height="[^"]*"/, 'height="100%"');
          svgCache.set(name, normalized);
          return normalized;
        }
      } catch {
        // Try next candidate URL
      }
    }
    svgCache.set(name, null);
    return null;
  })();

  pendingCache.set(name, promise);
  try {
    return await promise;
  } finally {
    pendingCache.delete(name);
  }
};

export default function DynamicIcon({
  name,
  size = "1.2em",
  className = "",
  style = {},
  ...props
}) {
  const StaticIcon = name ? staticIcons[name] : null;
  const [svgMarkup, setSvgMarkup] = useState(() =>
    name && svgCache.has(name) ? svgCache.get(name) : null
  );

  useEffect(() => {
    if (!name || staticIcons[name]) return;
    if (svgCache.has(name)) {
      setSvgMarkup(svgCache.get(name));
      return;
    }

    let active = true;
    fetchIconSvg(name).then((markup) => {
      if (active) setSvgMarkup(markup);
    });
    return () => {
      active = false;
    };
  }, [name]);

  if (!name) return null;

  // 1. Instant inline static icons for landing page
  if (StaticIcon) {
    return (
      <StaticIcon
        className={className}
        style={style}
        width={size}
        height={size}
        {...props}
      />
    );
  }

  // 2. Zero-bundle Iconify inline SVG (inherits `color: currentColor` reliably everywhere!)
  if (!svgMarkup) return null;

  const dimension = typeof size === "number" ? `${size}px` : size;

  return (
    <span
      role="img"
      aria-label={name}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: dimension,
        height: dimension,
        lineHeight: 1,
        verticalAlign: "middle",
        flexShrink: 0,
        ...style,
      }}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
      {...props}
    />
  );
}
