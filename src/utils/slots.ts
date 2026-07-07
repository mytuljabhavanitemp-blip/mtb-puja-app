export const MORNING_SLOT = "Morning (06:00 AM - 09:00 AM)";
export const EVENING_SLOT = "Evening (07:00 PM - 09:00 PM)";

export const BOOKING_SLOTS = [MORNING_SLOT, EVENING_SLOT];

export const getReportingTime = (slot: string) => {
    if (slot.includes("Morning")) return "05:30 AM";
    if (slot.includes("Evening")) return "05:30 PM";
    return null;
};
