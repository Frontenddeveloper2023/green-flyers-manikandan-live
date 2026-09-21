import axios from "axios";

const API_KEY = import.meta.env.VITE_GOOGLE_TIM_API_KEY;

export const getFlightEmission = async ({ data }) => {
    try {
        const {
            origin,
            destination,
            cabinClass = "ECONOMY",
            departureDate,
        } = data;

        const response = await axios.post(
            "https://travelimpactmodel.googleapis.com/v1/flights:computeScope3FlightEmissions",
            {
                flights: [
                    {
                        origin,
                        destination,
                        cabinClass,
                        departureDate: {
                            year: departureDate.year,
                            month: departureDate.month,
                            day: departureDate.day,
                        },
                    },
                ],
            },
            {
                params: { key: API_KEY },
                headers: { "Content-Type": "application/json" },
            }
        );

        const emission = response.data.flightEmissions?.[0]?.wtwEmissionsGramsPerPax;



        return response.data;
    } catch (error) {
        console.error("TIM API Error:", error.response?.data || error.message);

        const timError = error?.response?.data?.error;

        let userMessage = "Failed to calculate flight emissions.";

        if (timError?.message?.includes("cabin_class")) {
            userMessage =
                "Selected travel class is not supported. Please choose a valid class.";
        } else if (timError?.status === "INVALID_ARGUMENT") {
            userMessage =
                "Invalid flight details. Please check origin, destination, date, and class.";
        } else if (timError?.message) {
            userMessage = timError.message;
        }

        // 🔥 Throw a CLEAN error for UI
        throw new Error(userMessage);
    }
};
