export const dateToInt = (date) => {
    let postingIntDate =
        new Date([date]).getDate() +
        (new Date([date]).getMonth() + 1) * 256 +
        new Date([date]).getFullYear() * 65536;
    return postingIntDate;
};

export const intToDate = (intDate, format = "MM/DD/YYYY") => {
    if (!Number.isInteger(intDate)) {
        throw new Error("intDate must be an integer");
    }

    const day = intDate & 0xFF;
    const month = (intDate >> 8) & 0xFF;
    const year = intDate >> 16;

    // Basic validation
    if (
        year < 1 ||
        month < 1 || month > 12 ||
        day < 1 || day > 31
    ) {
        throw new Error("Invalid encoded date");
    }

    const dateParts = {
        DD: String(day).padStart(2, "0"),
        D: String(day),
        MM: String(month).padStart(2, "0"),
        M: String(month),
        YYYY: String(year),
        YY: String(year).slice(-2)
    };

    return format.replace(/YYYY|YY|DD|D|MM|M/g, token => dateParts[token]);
};

/*
Examples
console.log(intToDate(132776219)); 
// Default → 01/27/2026

console.log(intToDate(132776219, "DD-MM-YYYY"));
// 27-01-2026

console.log(intToDate(132776219, "YYYY-MM-DD"));
// 2026-01-27

console.log(intToDate(132776219, "M/D/YYYY"));
// 1/27/2026

console.log(intToDate(132776219, "DD.MM.YY"));

*/