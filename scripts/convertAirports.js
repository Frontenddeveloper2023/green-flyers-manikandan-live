import fs from "fs";
import path from "path";
import Papa from "papaparse";

const CSV_URL =
    "https://raw.githubusercontent.com/mborsetti/airportsdata/main/airportsdata/airports.csv";

const OUTPUT_DIR = path.resolve("src/data");
const OUTPUT_FILE = path.join(OUTPUT_DIR, "airports.json");

async function run() {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    const csv = await (await fetch(CSV_URL)).text();

    const { data } = Papa.parse(csv, {
        header: true,
        skipEmptyLines: true
    });

    const airports = data
        .filter(a => a.iata && a.lat && a.lon && a.country === "IN")
        .map(a => ({
            iata: a.iata,
            icao: a.icao || null,
            name: a.name || "",
            city: a.city || "",
            country: a.country || "",
            lat: Number(a.lat),
            lng: Number(a.lon)
        }));

    fs.writeFileSync(
        OUTPUT_FILE,
        JSON.stringify(airports, null, 2),
        "utf8"
    );


}

run();
